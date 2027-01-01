"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Scene, Tower } from "@/lib/tower/engine";
import { findShot, shotsOf, type Shot } from "@/data/projects";
import { Viewer, type Opened } from "./Viewer";

type Stage = {
  show: (scene: Scene, word: string) => void;
  to: (stop: number) => void;
  light: (projects: string[] | null, sky?: string | null) => void;
  cover: (covered: boolean) => void;
  view: (list: Shot[], id: string, from: HTMLElement) => void;
  stop: number;
  settled: boolean;
  key: string;
};
const Ctx = createContext<Stage>(null!);
export const useStage = () => useContext(Ctx);

/** Holds the 3D tower behind every page, the big word behind it and the picture viewer. */
export function StageProvider({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const engine = useRef<Tower | null>(null);
  const waiting = useRef<Scene | null>(null);
  const [at, setAt] = useState({ stop: 0, settled: true, key: "" });
  const [word, setWord] = useState("Kalamay");
  const [opened, setOpened] = useState<Opened | null>(null);

  useEffect(() => {
    let gone = false;
    import("@/lib/tower/engine").then(({ Tower }) => {
      if (gone) return;
      try {
        engine.current = new Tower(canvas.current!, room.current!, [...room.current!.children] as [HTMLElement, HTMLElement], tag.current!, {
          stop: (stop, settled) => setAt((a) => ({ ...a, stop, settled })),
          open: (id, from) => setOpened({ list: shotsOf(findShot(id).project), id, from, onClose: () => engine.current?.close() }),
          label: (id) => findShot(id).project.name,
          second: (id) => {
            const list = shotsOf(findShot(id).project);
            const i = list.findIndex((s) => s.id === id);
            return (list[i + 1] ?? list[i - 1]).id;
          },
        });
        if (waiting.current) engine.current.show(waiting.current);
      } catch {
        // No WebGL: the pages fall back to plain scrolling sections.
        document.documentElement.classList.add("flat");
      }
    });
    return () => {
      gone = true;
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  const show = useCallback((scene: Scene, w: string) => {
    waiting.current = scene;
    setWord(w);
    setAt({ stop: scene.start ?? 0, settled: !engine.current, key: scene.key });
    document.documentElement.classList.toggle("gliding", scene.mode === "glide");
    engine.current?.show(scene);
  }, []);
  const to = useCallback((i: number) => engine.current?.to(i), []);
  const light = useCallback((p: string[] | null, sky: string | null = null) => engine.current?.light(p, sky), []);
  const cover = useCallback((c: boolean) => void (engine.current && (engine.current.covered = c)), []);
  const view = useCallback((list: Shot[], id: string, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setOpened({ list, id, from: [r.left, r.top, innerWidth - r.right, innerHeight - r.bottom] });
  }, []);

  const stage = useMemo(() => ({ show, to, light, cover, view, ...at }), [show, to, light, cover, view, at]);

  return (
    <Ctx.Provider value={stage}>
      <Giant word={word} />
      <canvas ref={canvas} className="tower" aria-hidden="true" />
      <div ref={room} className="room" aria-hidden="true">
        <i />
        <i />
      </div>
      {children}
      <div ref={tag} className="tag" aria-hidden="true" />
      {opened && (
        <Viewer
          {...opened}
          linked={!!opened.onClose}
          onClose={() => {
            opened.onClose?.();
            setOpened(null);
          }}
        />
      )}
    </Ctx.Provider>
  );
}

/** One word, always exactly as wide as the screen. */
function Giant({ word }: { word: string }) {
  const el = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const fit = () => {
      const p = el.current;
      if (!p) return;
      p.style.fontSize = "100px";
      p.style.fontSize = `${Math.min((100 * innerWidth * 0.95) / p.offsetWidth, innerHeight * 0.52)}px`;
    };
    fit();
    document.fonts.ready.then(fit);
    addEventListener("resize", fit);
    return () => removeEventListener("resize", fit);
  }, [word]);
  return (
    <p ref={el} key={word} className="giant" aria-hidden="true">
      {word}
    </p>
  );
}
