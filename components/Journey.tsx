"use client";

import { useEffect, useMemo } from "react";
import type { Scene } from "@/lib/tower/engine";
import type { Pose } from "@/lib/tower/pose";
import { useStage } from "./Stage";

export type Stop = { label: string; pose: Pose; content: React.ReactNode };

/** A page told in stops: one notch of the wheel moves the tower, and the words follow. */
export function Journey({ id, word, title, stops }: { id: string; word: string; title: string; stops: Stop[] }) {
  const stage = useStage();
  const { show, to } = stage;
  const scene = useMemo<Scene>(() => {
    const hash = typeof location === "undefined" ? "" : decodeURIComponent(location.hash.slice(1));
    const start = stops.findIndex((s) => s.label.toLowerCase() === hash);
    return { key: id, mode: "glide", poses: stops.map((s) => s.pose), ...(start > 0 ? { start } : {}) };
  }, [id, stops]);
  useEffect(() => {
    document.documentElement.classList.remove("leaving");
    show(scene, word);
  }, [show, scene, word]);

  const active = stage.key === id ? stage.stop : 0;
  return (
    <div className="journey">
      <h1 className="sr-only">{title}</h1>
      {stops.map((s, i) => (
        <section
          key={s.label}
          aria-label={s.label}
          className={`stop${i === active && stage.settled ? " on" : ""}`}
          style={{ "--flat": s.pose.sky } as React.CSSProperties}
          onFocus={() => i !== active && to(i)}
        >
          {s.content}
        </section>
      ))}
      <nav className="ticks" aria-label={`${title}: stops`}>
        {stops.map((s, i) => (
          <button key={s.label} type="button" aria-label={s.label} aria-current={i === active || undefined} onClick={() => to(i)} />
        ))}
      </nav>
    </div>
  );
}
