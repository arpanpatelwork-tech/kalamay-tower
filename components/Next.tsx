"use client";

import { useStage } from "./Stage";

/** Moves to the next stop, for people who would rather press than scroll. */
export function Next({ children }: { children: React.ReactNode }) {
  const { to, stop } = useStage();
  return (
    <button type="button" className="pill" onClick={() => to(stop + 1)}>
      {children}
    </button>
  );
}
