"use client";

import { useEffect, useRef, useState } from "react";
import { findShot, type Shot } from "@/data/projects";
import { image } from "@/lib/images";
import { TLink } from "./TLink";

export type Opened = { list: Shot[]; id: string; from: [number, number, number, number]; onClose?: () => void };
type Props = Opened & { linked: boolean };

/** Full-screen picture that grows out of the window or image that was clicked. */
export function Viewer({ list, id, from, onClose, linked }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [i, setI] = useState(() => list.findIndex((s) => s.id === id));
  const swipe = useRef<number | null>(null);
  const shot = list[i];
  const { project } = findShot(shot.id);
  const img = image(shot.id);
  const step = (d: number) => setI((n) => (n + d + list.length) % list.length);

  useEffect(() => {
    const d = dialog.current!;
    if (!d.open) d.showModal();
  }, []);

  const [l, t, r, b] = from.map((v) => `${Math.max(0, Math.round(v))}px`);
  return (
    <dialog
      ref={dialog}
      className="viewer"
      aria-label={`${project.name}, renders`}
      style={{ "--from": `inset(${t} ${r} ${b} ${l})` } as React.CSSProperties}
      onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }}
      onPointerDown={(e) => (swipe.current = e.pointerType === "mouse" ? null : e.clientX)}
      onPointerUp={(e) => {
        const d = swipe.current === null ? 0 : e.clientX - swipe.current;
        swipe.current = null;
        if (Math.abs(d) > 50) step(d < 0 ? 1 : -1);
      }}
    >
      <img key={shot.id} src={img.src} srcSet={img.srcSet} sizes="100vw" alt={shot.alt} draggable={false} />
      <div>
        <p aria-live="polite">
          <b>{project.name}</b>
          <span>
            {shot.alt}. {i + 1} of {list.length}
          </span>
        </p>
        <button type="button" className="pill" onClick={() => step(-1)}>
          Previous
        </button>
        <button type="button" className="pill" onClick={() => step(1)}>
          Next
        </button>
        {linked && project.slug && (
          <TLink href={`/projects/${project.slug}`} className="pill" onClick={() => dialog.current?.close()}>
            See the project
          </TLink>
        )}
        <button type="button" className="pill" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </div>
    </dialog>
  );
}
