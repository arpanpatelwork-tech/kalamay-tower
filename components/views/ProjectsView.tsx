"use client";

import { useEffect, useState } from "react";
import { categories, projects, shotCount, type Category } from "@/data/projects";
import { SKY, type Pose } from "@/lib/tower/pose";
import { useStage } from "@/components/Stage";
import { TLink } from "@/components/TLink";
import { useScene } from "@/components/useScene";

const POSE: Pose = { sky: SKY.vermilion, yaw: -0.42, pitch: 0.06, zoom: 0.6, at: [-50, 71, 15], shift: [0.52, 0], tall: { zoom: -0.04, shift: [0, 0.5] } };

export function ProjectsView() {
  const { light } = useStage();
  const [filter, setFilter] = useState<Category | "All">("All");
  const [over, setOver] = useState<string | null>(null);
  useScene("/projects", "Projects", POSE);
  const list = projects.filter((p) => filter === "All" || p.category === filter);

  useEffect(() => {
    const one = projects.find((p) => p.slug === over);
    light(one ? [one.slug] : filter === "All" ? null : list.map((p) => p.slug), one?.sky ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [light, filter, over]);

  return (
    <div className="projects">
      <h1 className="sr-only">Projects</h1>
      <div className="filters" role="group" aria-label="Show">
        {(["All", ...categories] as const).map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
      </div>
      <ul className="names" onPointerLeave={() => setOver(null)}>
        {list.map((p) => (
          <li key={p.slug}>
            <TLink
              href={`/projects/${p.slug}`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOver(p.slug)}
              onFocus={() => setOver(p.slug)}
              onBlur={() => setOver(null)}
            >
              <strong>{p.name}</strong>
              <span>
                {p.kind}, {shotCount(p)} views
              </span>
            </TLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
