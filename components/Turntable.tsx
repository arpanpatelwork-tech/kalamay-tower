"use client";

import { useRef, useState } from "react";
import type { Project } from "@/data/projects";
import { Render } from "./Render";

/** Three views of one chair. Drag across it, or press a view, to turn it. */
export function Turntable({ views, name }: { views: NonNullable<Project["views"]>; name: string }) {
  const [at, setAt] = useState(1);
  const from = useRef<{ x: number; at: number } | null>(null);
  return (
    <div className="turntable">
      <div
        className="turntable-view"
        onPointerDown={(e) => {
          from.current = { x: e.clientX, at };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!from.current) return;
          const steps = Math.round((e.clientX - from.current.x) / (e.currentTarget.offsetWidth / 5));
          setAt(Math.min(views.length - 1, Math.max(0, from.current.at + steps)));
        }}
        onPointerUp={() => (from.current = null)}
        onPointerCancel={() => (from.current = null)}
      >
        {views.map((v, i) => (
          <div key={v.id} data-on={i === at || undefined} aria-hidden={i !== at}>
            <Render id={v.id} alt={v.alt} sizes="100vw" priority={i === 1} />
          </div>
        ))}
      </div>
      <div className="filters" role="group" aria-label={`Views of ${name}`}>
        {views.map((v, i) => (
          <button key={v.id} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
            {v.label}
          </button>
        ))}
        <span>Drag to turn</span>
      </div>
    </div>
  );
}
