"use client";

import { useEffect, useRef } from "react";
import type { Shot } from "@/data/projects";
import { useStage } from "./Stage";
import { Render } from "./Render";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Runs while the element is near the screen, with the scroll position smoothed between wheel notches. */
function useProgress(ref: React.RefObject<HTMLElement | null>, paint: (el: HTMLElement, p: number) => void) {
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return paint(el, 1);
    let raf = 0;
    let p = -1;
    const tick = () => {
      const r = el.getBoundingClientRect();
      // Upright screens show the picture in the flow of the page: follow the picture itself.
      const own = innerWidth / innerHeight <= 1.2 && el.querySelector(".grow-window")?.getBoundingClientRect();
      const goal = own
        ? clamp((innerHeight * 0.96 - own.top) / (innerHeight * 0.5))
        : clamp((innerHeight * 0.55 - r.top) / Math.max(1, r.height - innerHeight * 0.55));
      p = p < 0 ? goal : p + (goal - p) * 0.14;
      paint(el, Math.abs(goal - p) < 0.0005 ? goal : p);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    }, { rootMargin: "20%" });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref, paint]);
}

const grow = (el: HTMLElement, p: number) => {
  const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
  el.style.setProperty("--shut", (1 - clamp(e / 0.85)).toFixed(4));
};

/** A window in the page that opens to the full screen as you scroll past it. */
export function Grow({ shot, list, children }: { shot: Shot; list: Shot[]; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { view } = useStage();
  useProgress(ref, grow);
  return (
    <div ref={ref} className="grow">
      <div className="grow-view">
        <div className="grow-words">{children}</div>
        <button type="button" className="grow-window" onClick={(e) => view(list, shot.id, e.currentTarget)} aria-label={`Open: ${shot.alt}`}>
          <Render id={shot.id} alt={shot.alt} sizes="100vw" />
        </button>
      </div>
    </div>
  );
}

/** Smaller pictures that open their shutters once, when they come into view. */
export function Shutter({ shot, list, sizes }: { shot: Shot; list: Shot[]; sizes: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const { view } = useStage();
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("open");
      io.disconnect();
    }, { rootMargin: "0px 0px -18%" });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <button ref={ref} type="button" className="shutter" onClick={(e) => view(list, shot.id, e.currentTarget)} aria-label={`Open: ${shot.alt}`}>
      <Render id={shot.id} alt={shot.alt} sizes={sizes} />
    </button>
  );
}
