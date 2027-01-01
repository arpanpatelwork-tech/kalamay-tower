import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import tower from "@/data/tower.json";
import { asset, image } from "@/lib/images";
import { Glide } from "./glide";
import { inkOn, type Pose } from "./pose";

export type Scene = {
  key: string;
  poses: Pose[];
  /** "glide" scrolls through the poses; "page" keeps the first and lets the page scroll. */
  mode: "glide" | "page";
  start?: number;
};
type Events = {
  stop: (index: number, settled: boolean) => void;
  open: (id: string, from: [number, number, number, number]) => void;
  label: (id: string) => string;
  /** Another view of the same project, shown under the first on phones. */
  second: (id: string) => string;
};
type Full = {
  yaw: number; pitch: number; zoom: number; x: number; y: number; z: number; sx: number; sy: number;
  night: number; wire: number; burst: number; shade: number; run: number;
};
type Pane = {
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  id: string | null; home: THREE.Vector3; side: 1 | -1; row: number; w: number; h: number;
  color: THREE.Color; fling: THREE.Vector3; level: number; pop: number;
};

const CX = 360;
const FOOT = 358.6;
const DEPTH = 30;
const BLINDS = ["#8a3f31", "#d9930f", "#8fa68c", "#23254f", "#5d83a6", "#d8ccb4", "#1f6a74"];
const KEYS = ["yaw", "pitch", "zoom", "x", "y", "z", "sx", "sy", "night", "wire", "burst", "shade", "run"] as const;
const IN_WINDOW = 4.35;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const inOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const mix = (a: Full, b: Full, t: number) => {
  const o = {} as Full;
  for (const k of KEYS) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
};
const TAU = Math.PI * 2;
/** Same direction, but reached by the shortest turn. */
const nearest = (yaw: number, from: number) => yaw + Math.round((from - yaw) / TAU) * TAU;

/** The Kalamay logo as a building: one scene that stays on screen across every page. */
export class Tower {
  private gl: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(17, 1, 1, 6000);
  private pivot = new THREE.Group();
  private panes: Pane[] = [];
  private wall = new THREE.MeshStandardMaterial({ color: "#fff0dc", roughness: 0.85, transparent: true });
  private lamp = new THREE.MeshStandardMaterial({ color: "#e0a22e", emissive: "#ffb02e", roughness: 0.5, transparent: true });
  private line = new THREE.LineBasicMaterial({ color: "#fbeed6", transparent: true, opacity: 0 });
  private ground = new THREE.ShadowMaterial({ opacity: 0.3 });
  private sun = new THREE.DirectionalLight("#fff1dc", 2.5);
  private air = new THREE.HemisphereLight("#ffe9dc", "#ef6a44", 1.5);
  private bulb = new THREE.PointLight("#ffb648", 0, 260, 1.2);
  private glide: Glide;
  private stopEvents = new AbortController();
  private raf = 0;
  private last = performance.now();
  private age = 0;
  private still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  private current: Scene = { key: "", poses: [{ sky: "#ef4f2a" }], mode: "page" };
  private from: Full | null = null;
  private fromPane: Pane | null = null;
  private blend = 1;
  private live!: Full;
  private livePane: Pane | null = null;
  private remembered = new Map<string, number>();
  private returning = false;

  private turn = { yaw: 0, pitch: 0 };
  private pointer = { x: 0, y: 0 };
  private hover: Pane | null = null;
  private opened: { pane: Pane; t: number; on: boolean; sent: boolean } | null = null;
  private only: string[] | null = null;
  private shownStop = -1;
  private shownSettled = false;
  private shownSky = "";
  private skyOverride: string | null = null;
  private picture = "";
  private ready = new Set<string>();
  private slow = 0;
  private ratio = Math.min(devicePixelRatio, 2);
  /** Set while the page covers the whole scene, so nothing is drawn for nobody. */
  covered = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private room: HTMLElement,
    private pics: [HTMLElement, HTMLElement],
    private tag: HTMLElement,
    private on: Events,
  ) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.PCFShadowMap;
    const signal = this.stopEvents.signal;
    this.glide = new Glide({
      notch: 0.22, speed: this.still ? 4 : 0.62, ease: this.still ? 12 : 3.8, signal,
      blocked: () => this.current.mode !== "glide" || !!this.opened || !!document.querySelector("dialog[open]"),
    });
    this.build();
    this.live = this.full(this.current.poses[0]);
    addEventListener("resize", this.size, { signal });
    addEventListener("popstate", () => (this.returning = true), { signal });
    addEventListener("pointermove", (e) => {
      this.pointer.x = (e.clientX / innerWidth) * 2 - 1;
      this.pointer.y = (e.clientY / innerHeight) * 2 - 1;
    }, { signal, passive: true });
    this.hands(signal);
    this.size();
    this.raf = requestAnimationFrame(this.frame);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.stopEvents.abort();
    this.scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    this.gl.dispose();
  }

  // ------------------------------------------------------------------ building

  private build() {
    const { scene, pivot } = this;
    scene.add(pivot);
    const solid = (d: string, depth: number, material: THREE.Material) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`;
      const shapes = new SVGLoader().parse(svg).paths.flatMap((p) => p.toShapes());
      const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false, curveSegments: 10 });
      // SVG runs downwards: mirror it, then swap two corners of each triangle so faces point out again.
      g.scale(1, -1, 1);
      const p = g.attributes.position;
      const a = new THREE.Vector3();
      const b = new THREE.Vector3();
      for (let i = 0; i < p.count; i += 3) {
        a.fromBufferAttribute(p, i);
        b.fromBufferAttribute(p, i + 1);
        p.setXYZ(i, b.x, b.y, b.z);
        p.setXYZ(i + 1, a.x, a.y, a.z);
      }
      g.computeVertexNormals();
      g.translate(-CX, FOOT, -depth / 2);
      const mesh = new THREE.Mesh(g, material);
      mesh.castShadow = mesh.receiveShadow = true;
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(g, 25), this.line);
      pivot.add(mesh, edges);
    };
    solid(tower.body, DEPTH, this.wall);
    solid(tower.lamp, 16, this.lamp);

    const atlas = new THREE.TextureLoader().load(asset("/tower/atlas.webp"));
    atlas.colorSpace = THREE.SRGBColorSpace;
    atlas.anisotropy = 8;
    const step = tower.ids.length / tower.windows.length;
    let next = 0;
    tower.windows.forEach(([x0, y0, x1, y1], i) => {
      const n = Math.floor((i + 1) * step) > Math.floor(i * step) ? next++ : -1;
      const w = x1 - x0 + 0.5;
      const h = y1 - y0 + 0.5;
      for (const side of [1, -1] as const) {
        const g = new THREE.PlaneGeometry(w, h);
        if (n >= 0) {
          const uv = g.attributes.uv;
          const col = n % tower.cols;
          const row = Math.floor(n / tower.cols);
          for (let j = 0; j < 4; j++)
            uv.setXY(j, (col + 0.01 + uv.getX(j) * 0.98) / tower.cols, 1 - (row + 0.99 - uv.getY(j) * 0.98) / tower.rows);
        }
        const color = new THREE.Color(n < 0 ? BLINDS[i % 7] : "#fff");
        const material = new THREE.MeshBasicMaterial({ color: color.clone(), map: n < 0 ? null : atlas, transparent: true });
        const mesh = new THREE.Mesh(g, material);
        const home = new THREE.Vector3((x0 + x1) / 2 - CX, FOOT - (y0 + y1) / 2, side * (DEPTH / 2 - 1.4));
        mesh.position.copy(home);
        if (side < 0) mesh.rotation.y = Math.PI;
        // A fixed scatter, so the burst looks the same every time.
        const r = (k: number) => ((Math.sin((i + 1) * k) * 43758.5453) % 1 + 1) % 1;
        const fling = new THREE.Vector3((r(12.9) - 0.4) * 260 + home.x * 0.3 + 20, (r(78.2) - 0.4) * 190, side * (20 + r(37.7) * 120));
        const pane: Pane = { mesh, id: n < 0 ? null : tower.ids[n], home, side, row: Math.floor(i / 7), w, h, color, fling, level: 1, pop: 0 };
        mesh.userData.pane = pane;
        pivot.add(mesh);
        this.panes.push(pane);
      }
    });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), this.ground);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    const { sun } = this;
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -260, right: 260, top: 300, bottom: -200, near: 10, far: 1200 });
    sun.shadow.bias = -0.0006;
    this.bulb.position.set(420.6 - CX, FOOT - 318, 0);
    pivot.add(this.bulb);
    scene.add(floor, sun, sun.target, this.air);
  }

  private pane(id: string) {
    return this.panes.find((p) => p.side > 0 && p.id === id) ?? null;
  }

  private full(p: Pose): Full {
    const pane = p.window ? this.pane(p.window) : null;
    const tall = innerWidth / innerHeight < 0.9;
    const q = tall ? { ...p, zoom: (p.zoom ?? 0) - 0.4, shift: [0, 0.3] as [number, number], ...p.tall } : p;
    // Short phones, or a browser bar in the way: make the building smaller and lift it.
    const low = tall && innerHeight / innerWidth < 1.85 && !pane ? 1 : 0;
    const at = pane ? [pane.home.x, pane.home.y, DEPTH / 2] : (q.at ?? [0, 116, 0]);
    return {
      yaw: pane ? 0 : (q.yaw ?? 0), pitch: pane ? 0 : (q.pitch ?? 0), zoom: pane ? IN_WINDOW : (q.zoom ?? 0) - low * 0.24,
      x: at[0], y: at[1], z: at[2],
      sx: pane ? 0 : (q.shift?.[0] ?? 0), sy: pane ? this.frameBox().rise : (q.shift?.[1] ?? 0) + low * 0.07,
      night: q.night ?? 0, wire: q.wire ?? 0, burst: q.burst ?? 0, shade: q.shade ?? 0, run: q.run ?? 0,
    };
  }

  // ------------------------------------------------------------------- control

  /** Flies from wherever the camera is now to another page's scene. */
  show(scene: Scene) {
    if (scene.key === this.current.key) return;
    const first = this.current.key === "";
    this.remembered.set(this.current.key, Math.round(this.glide.target));
    this.current = scene;
    this.glide.reset(scene.poses.length - 1, scene.start ?? (this.returning ? (this.remembered.get(scene.key) ?? 0) : 0));
    this.returning = false;
    this.opened = null;
    this.only = this.skyOverride = null;
    this.covered = false;
    this.shownStop = -1;
    this.turn = { yaw: 0, pitch: 0 };
    if (first || this.still) this.blend = 1;
    else {
      this.from = { ...this.live };
      this.fromPane = this.livePane;
      this.blend = 0;
    }
    for (const p of scene.poses) if (p.window) this.load(p.window);
  }

  to(i: number) {
    if (!this.opened) this.glide.to(i);
  }

  /** Lights only the windows of these projects, and can colour the sky to match. */
  light(projects: string[] | null, sky: string | null = null) {
    this.only = projects;
    this.skyOverride = sky;
  }

  close() {
    if (this.opened) this.opened.on = false;
  }

  private load(id: string) {
    if (this.ready.has(id)) return;
    const img = new Image();
    img.onload = () => this.ready.add(id);
    img.src = image(id).at(innerWidth * Math.min(devicePixelRatio, 2));
  }

  private hands(signal: AbortSignal) {
    const { canvas } = this;
    const ray = new THREE.Raycaster();
    const at = new THREE.Vector2();
    const hit = (e: PointerEvent): Pane | null => {
      if (this.live.wire > 0.5 || this.live.shade > 0.5 || this.live.zoom > 2.6) return null;
      at.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
      ray.setFromCamera(at, this.cam);
      const pane = ray.intersectObjects(this.pivot.children.filter((o) => (o as THREE.Mesh).isMesh), false)[0]?.object.userData.pane as Pane | undefined;
      return pane?.id ? pane : null;
    };
    let drag: { x: number; y: number; yaw: number; pitch: number; far: number; mouse: boolean } | null = null;
    canvas.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, ...this.turn, far: 0, mouse: e.pointerType === "mouse" };
      canvas.setPointerCapture(e.pointerId);
    }, { signal });
    canvas.addEventListener("pointermove", (e) => {
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag.far = Math.max(drag.far, Math.hypot(dx, dy));
        this.turn.yaw = drag.yaw + dx * 0.007;
        if (drag.mouse) this.turn.pitch = Math.max(-0.1, Math.min(0.9, drag.pitch + dy * 0.004));
        canvas.style.cursor = "grabbing";
        return;
      }
      if (e.pointerType !== "mouse") return;
      const pane = hit(e);
      if (pane !== this.hover) {
        this.hover = pane;
        this.tag.classList.toggle("on", !!pane);
        if (pane) this.tag.textContent = this.on.label(pane.id!);
      }
      canvas.style.cursor = pane ? "pointer" : "grab";
      this.tag.style.transform = `translate(${Math.min(e.clientX + 16, innerWidth - 220)}px,${e.clientY + 18}px)`;
    }, { signal });
    canvas.addEventListener("pointerup", (e) => {
      const d = drag;
      drag = null;
      canvas.style.cursor = "";
      if (!d || d.far > 7 || this.opened) return;
      const pane = (d.mouse && this.hover) || hit(e);
      if (pane) this.open(pane);
    }, { signal });
    const away = () => {
      drag = null;
      this.hover = null;
      this.tag.classList.remove("on");
    };
    canvas.addEventListener("pointercancel", away, { signal });
    canvas.addEventListener("pointerleave", () => !drag && away(), { signal });
  }

  private open(pane: Pane) {
    this.load(pane.id!);
    this.opened = { pane, t: 0, on: true, sent: false };
    this.hover = null;
    this.tag.classList.remove("on");
  }

  /**
   * Upright screens show each render whole, across the full width, instead of cropping it to
   * fill the height. Where there is room, a second view stands below it.
   */
  private frameBox() {
    const w = innerWidth;
    const h = innerHeight;
    if (w / h > 1.2) return { framed: false, double: false, top: 0, width: w, height: h, rise: 0 };
    const bar = 84;
    const words = 226;
    const height = Math.min((w * 9) / 16, h - bar - words);
    const double = h - bar - words - 2 * height - 8 >= 0;
    const top = double ? bar : bar + Math.max(0, (h - bar - words - height) / 2);
    return { framed: true, double, top, width: (height * 16) / 9, height, rise: 1 - (2 * (top + height / 2)) / h };
  }

  private size = () => {
    this.picture = "";
    this.gl.setPixelRatio(this.ratio);
    this.gl.setSize(innerWidth, innerHeight, false);
    this.cam.aspect = innerWidth / innerHeight;
  };

  // --------------------------------------------------------------------- frame

  private look = new THREE.Vector3();
  private corner = new THREE.Vector3();
  private up = new THREE.Vector3(0, 1, 0);
  private c = {
    day: new THREE.Color("#fff0dc"), dark: new THREE.Color("#34377f"), shade: new THREE.Color("#1a0f0a"),
    airDay: new THREE.Color("#ffe9dc"), airNight: new THREE.Color("#5a5fd0"), sky: new THREE.Color("#ef4f2a"),
  };

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const gap = now - this.last;
    const dt = Math.min(0.05, gap / 1000);
    this.last = now;
    if (this.covered || document.hidden) return;
    this.age += dt;
    const { poses } = this.current;
    const pos = this.glide.tick(dt, now);

    // Pose of the page itself, between two stops.
    const i = Math.min(Math.max(0, poses.length - 2), Math.floor(pos));
    const f = pos - i;
    const A = poses[i];
    const Z = poses[Math.min(poses.length - 1, i + 1)];
    let P = mix(this.full(A), this.full(Z), inOut(f));
    const hop = Math.sin(Math.PI * f);
    if (A.window && Z.window && A !== Z) {
      P.zoom -= hop * 2.5;
      P.yaw += hop * 0.5 * (i % 2 ? 1 : -1);
      P.pitch += hop * 0.12;
    }
    const nearest_ = Math.round(pos);
    let pane = poses[nearest_].window ? this.pane(poses[nearest_].window!) : null;

    // The visitor's own hand, on top of the pose.
    if (this.glide.moving) {
      this.turn.yaw *= Math.exp(-dt * 5);
      this.turn.pitch *= Math.exp(-dt * 5);
    }
    const free = (1 - smooth(1.6, 3, P.zoom)) * (1 - P.wire * 0.4);
    const idle = this.still ? 0 : Math.sin(this.age * 0.5) * 0.07 * (P.yaw || P.pitch ? 1 : 0);
    P.yaw += (this.turn.yaw + idle + this.pointer.x * 0.05) * free;
    P.pitch = Math.max(0, P.pitch + (this.turn.pitch + this.pointer.y * 0.03) * free);

    // Flight from the last page.
    if (this.blend < 1 && this.from) {
      this.blend = Math.min(1, this.blend + dt / 1.5);
      const t = inOut(this.blend);
      const a = this.from;
      const both = a.zoom > 3 && P.zoom > 3;
      const b = { ...P, yaw: nearest(P.yaw, a.yaw) };
      if (this.fromPane !== pane || !both) {
        const q = mix(a, b, t);
        if (both) {
          q.zoom -= Math.sin(Math.PI * this.blend) * 2.7;
          q.yaw += Math.sin(Math.PI * this.blend) * 0.45;
        }
        P = q;
        if (this.blend < 0.5) pane = this.fromPane;
      }
    }

    // A window opened by hand.
    const o = this.opened;
    if (o) {
      o.t += ((o.on ? 1 : 0) - o.t) * (1 - Math.exp(-dt * (this.still ? 40 : 4.6)));
      const yaw = nearest(o.pane.side > 0 ? 0 : Math.PI, P.yaw);
      P = mix(P, { ...P, yaw, pitch: 0, zoom: 3.9, x: o.pane.home.x, y: o.pane.home.y, z: o.pane.home.z, sx: 0, sy: 0, burst: 0 }, o.t);
      pane = null;
    }
    this.live = P;
    this.livePane = pane;

    // Camera.
    const rise = this.still ? 1 : 1 - (1 - Math.min(1, this.age / 1.8)) ** 4;
    this.pivot.scale.y = 0.02 + 0.98 * rise;
    this.pivot.rotation.y = P.yaw;
    const dist = 950 / Math.exp(P.zoom);
    const half = dist * Math.tan(THREE.MathUtils.degToRad(8.5));
    this.look.set(P.x, P.y, P.z).applyAxisAngle(this.up, P.yaw);
    this.look.x -= P.sx * half * this.cam.aspect;
    this.look.y -= P.sy * half;
    this.cam.position.set(this.look.x, this.look.y + Math.sin(P.pitch) * dist, this.look.z + Math.cos(P.pitch) * dist);
    this.cam.lookAt(this.look);
    this.cam.updateProjectionMatrix();
    this.cam.updateMatrixWorld();
    this.pivot.updateMatrixWorld();

    if (o) {
      if (o.on && !o.sent && o.t > 0.95) {
        o.sent = true;
        this.on.open(o.pane.id!, this.rect(o.pane));
      }
      if (!o.on && o.t < 0.004) this.opened = null;
    }

    this.paint(P, dt);
    const inside = this.through(P, pane);
    this.report(pos, poses);
    if (inside < 1) this.gl.render(this.scene, this.cam);
    this.pace(gap);
  };

  private paint(P: Full, dt: number) {
    const { c } = this;
    const n = P.night;
    this.sun.position.set(-170, 300, 330);
    this.sun.intensity = (2.5 * (1 - n) + 0.35 * n) * (1 - P.shade);
    this.air.intensity = 1.5 * (1 - n) + 0.9 * n;
    this.air.color.lerpColors(c.airDay, c.airNight, n);
    this.air.groundColor.lerp(c.sky, Math.min(1, dt * 3));
    this.wall.color.lerpColors(c.day, c.dark, n).lerp(c.shade, P.shade);
    this.wall.opacity = this.lamp.opacity = 1 - P.wire;
    this.wall.depthWrite = this.lamp.depthWrite = P.wire < 0.5;
    this.line.opacity = P.wire;
    this.ground.opacity = (0.28 + 0.15 * n) * Math.min(1, P.pitch * 12) * (1 - P.wire) * (1 - P.shade);
    this.bulb.intensity = n * 9000;
    this.lamp.emissiveIntensity = (0.1 + n * 0.75) * (1 - P.shade * 0.9);
    const wave = (this.age * 5) % 24;
    for (const p of this.panes) {
      const own = !this.only || (!!p.id && this.only.includes(p.id.split("/")[0]));
      p.level += ((own ? 1 : p.id ? 0.1 : 0.16) - p.level) * Math.min(1, dt * 7);
      const ran = P.run ? 1 - P.run * (1 - Math.max(0.12, 1 - Math.abs(wave - 3 - (15 - p.row)) / 4)) : 1;
      const level = p.level * ran * (p.id ? 1 : 1 - n * 0.75) * (0.94 + n * 0.14) * (1 - P.shade * 0.94) * (p === this.hover ? 1.35 : 1);
      p.mesh.material.color.copy(p.color).multiplyScalar(level);
      p.mesh.material.opacity = 1 - P.wire * (p.id ? 0.55 : 1);
      // Chosen windows swell out of the wall.
      p.pop += ((this.only && own && P.zoom < 2.6 ? 1 : 0) - p.pop) * Math.min(1, dt * 6);
      const b = P.burst;
      p.mesh.position.copy(p.home).addScaledVector(p.fling, b);
      p.mesh.position.z += p.side * p.pop * 2.2;
      if (b > 0.01) p.mesh.position.y = Math.max(8, p.mesh.position.y + Math.sin(this.age * 0.9 + p.fling.x) * 3 * b);
      p.mesh.scale.setScalar(1 + b * (p.id ? 3.4 : 0.6) + p.pop * 0.5);
    }
  }

  /** The render grows out of its window until it is the whole screen. Returns 1 when it is. */
  private through(P: Full, pane: Pane | null) {
    const q = pane?.id ? smooth(2.9, 4.15, P.zoom) : 0;
    if (pane?.id && this.picture !== pane.id) {
      this.picture = pane.id;
      this.load(pane.id);
      const url = (id: string) => `url("${image(id).at(innerWidth * Math.min(devicePixelRatio, 2))}")`;
      const box = this.frameBox();
      this.room.classList.toggle("framed", box.framed);
      document.documentElement.classList.toggle("upright", box.framed);
      this.pics[0].style.backgroundImage = url(pane.id);
      this.pics[1].style.backgroundImage = box.double ? url(this.on.second(pane.id)) : "";
      this.pics.forEach((p, i) =>
        Object.assign(p.style, box.framed
          ? { inset: "auto", left: `${(innerWidth - box.width) / 2}px`, top: `${box.top + i * (box.height + 8)}px`, width: `${box.width}px`, height: `${box.height}px` }
          : { inset: "", left: "", top: "", width: "", height: "" }));
    }
    const seen = pane?.id && this.ready.has(pane.id) ? smooth(0, 0.1, q) : 0;
    this.room.style.opacity = String(seen);
    this.room.style.visibility = seen ? "visible" : "hidden";
    if (seen && pane) {
      const u = 1 - smooth(0.08, 0.9, q);
      const [l, t, r, b] = this.rect(pane);
      this.room.style.clipPath = u ? `inset(${t * u}px ${r * u}px ${b * u}px ${l * u}px)` : "none";
      const upright = this.room.classList.contains("framed");
      this.pics[0].style.transform = upright ? "none" : `scale(${1.03 + (1 - q) * 0.18}) translate(${this.pointer.x * -0.5}%,${this.pointer.y * -0.5}%)`;
    }
    document.documentElement.classList.toggle("inside", q > 0.45 && !!seen);
    return q > 0.995 && seen === 1 ? 1 : 0;
  }

  private report(pos: number, poses: Pose[]) {
    const n = Math.round(pos);
    const settled = Math.abs(pos - n) < 0.16 && this.blend > 0.55 && !this.opened;
    if (n !== this.shownStop || settled !== this.shownSettled) {
      this.shownStop = n;
      this.shownSettled = settled;
      this.on.stop(n, settled);
    }
    const sky = this.skyOverride ?? poses[n].sky;
    if (sky !== this.shownSky) {
      this.shownSky = sky;
      this.c.sky.set(sky);
      document.documentElement.style.setProperty("--sky", sky);
      document.documentElement.style.setProperty("--ink", inkOn(sky));
    }
  }

  /** Lowers the sharpness, then the shadows, on computers that cannot keep up. */
  private pace(gap: number) {
    if (gap > 250) return;
    this.slow = Math.max(0, this.slow + (gap > 24 ? 1 : -0.6));
    if (this.slow < 50 || this.age < 2) return;
    this.slow = 0;
    if (this.ratio > 0.8) {
      this.ratio = Math.max(0.75, this.ratio * 0.75);
      this.size();
    } else this.sun.castShadow = false;
  }

  /** Distance of a window from the four edges of the screen: left, top, right, bottom. */
  private rect(pane: Pane): [number, number, number, number] {
    const xs: number[] = [];
    const ys: number[] = [];
    for (const [x, y] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
      this.corner.set((x * pane.w) / 2, (y * pane.h) / 2, 0).applyMatrix4(pane.mesh.matrixWorld).project(this.cam);
      xs.push(((this.corner.x + 1) / 2) * innerWidth);
      ys.push(((1 - this.corner.y) / 2) * innerHeight);
    }
    const edge = (v: number) => Math.max(0, v);
    return [edge(Math.min(...xs)), edge(Math.min(...ys)), edge(innerWidth - Math.max(...xs)), edge(innerHeight - Math.max(...ys))];
  }
}
