type Options = { notch: number; speed: number; ease: number; blocked: () => boolean; signal: AbortSignal };

/**
 * Scrolling in whole moves. One notch of a mouse wheel starts a move and the move
 * always finishes at the next stop; trackpads, swipes and keys drive the same value.
 */
export class Glide {
  max = 0;
  pos = 0;
  target = 0;
  private dir = 0;
  private dest = 0;
  private last = -1e9;
  private locked = false;

  constructor(private o: Options) {
    const on = { passive: false, signal: o.signal };
    addEventListener(
      "wheel",
      (e) => {
        if (o.blocked() || e.ctrlKey) return;
        e.preventDefault();
        const px = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 600 : 1);
        this.push(Math.max(-1.6, Math.min(1.6, px / 100)) * o.notch);
      },
      on,
    );
    addEventListener(
      "keydown",
      (e) => {
        const el = e.target as HTMLElement;
        if (o.blocked() || e.ctrlKey || e.metaKey || e.altKey || el.closest?.("input,textarea,select,dialog")) return;
        if (e.key === " " && el.closest?.("button,a")) return;
        const step = ["ArrowDown", "PageDown", " "].includes(e.key) ? 1 : ["ArrowUp", "PageUp"].includes(e.key) ? -1 : 0;
        if (!step && e.key !== "Home" && e.key !== "End") return;
        e.preventDefault();
        if (step) this.to(Math.round(this.locked ? this.dest : this.target) + step);
        else this.to(e.key === "Home" ? 0 : this.max);
      },
      on,
    );
    let y: number | null = null;
    addEventListener("touchstart", (e) => void (y = e.touches.length === 1 ? e.touches[0].clientY : null), on);
    addEventListener(
      "touchmove",
      (e) => {
        if (y === null || o.blocked()) return;
        const now = e.touches[0].clientY;
        this.push(((y - now) / innerHeight) * 1.7);
        y = now;
      },
      { passive: true, signal: o.signal },
    );
  }

  private clamp = (v: number) => Math.min(this.max, Math.max(0, v));

  private push(d: number) {
    this.dir = Math.sign(d) || this.dir;
    this.last = performance.now();
    this.locked = false;
    this.target = this.clamp(this.target + d);
  }

  reset(max: number, at: number) {
    this.max = max;
    this.pos = this.target = this.dest = this.clamp(at);
    this.locked = false;
  }

  to(i: number) {
    this.dest = this.clamp(i);
    this.locked = true;
  }

  get moving() {
    return Math.abs(this.target - this.pos) > 0.02;
  }

  tick(dt: number, now: number) {
    if (!this.locked && now - this.last > 150 && Math.abs(this.target - Math.round(this.target)) > 0.001) {
      const t = this.target;
      const f = t - Math.floor(t);
      this.dest = this.dir > 0 ? (f > 0.1 ? Math.ceil(t) : Math.floor(t)) : f < 0.9 ? Math.floor(t) : Math.ceil(t);
      this.locked = true;
    }
    if (this.locked) {
      const d = this.dest - this.target;
      this.target += Math.sign(d) * Math.min(Math.abs(d), dt * this.o.speed * Math.max(1, Math.abs(d) * 0.9));
      if (this.target === this.dest) this.locked = false;
    }
    this.pos += (this.target - this.pos) * (1 - Math.exp(-dt * this.o.ease));
    return this.pos;
  }
}
