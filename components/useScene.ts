"use client";

import { useEffect } from "react";
import type { Pose } from "@/lib/tower/pose";
import { useStage } from "./Stage";

/** One fixed tower scene behind a page that scrolls normally. */
export function useScene(key: string, word: string, pose: Pose) {
  const { show, cover } = useStage();
  useEffect(() => {
    document.documentElement.classList.remove("leaving");
    show({ key, mode: "page", poses: [pose] }, word);
    const onScroll = () => cover(scrollY > innerHeight);
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cover(false);
    };
  }, [show, cover, key, word, pose]);
}
