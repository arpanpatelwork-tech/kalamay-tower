"use client";

import { useEffect, useState } from "react";
import { categories, folder, inAll, onSite, projects, shotCount, type Category } from "@/data/projects";
import { image } from "@/lib/images";
import { SKY, type Pose } from "@/lib/tower/pose";
import { Footer } from "@/components/Chrome";
import { Grow, Shutter } from "@/components/Grow";
import { useStage } from "@/components/Stage";
import { TLink } from "@/components/TLink";
import { useScene } from "@/components/useScene";

const POSE: Pose = { sky: SKY.vermilion, yaw: -0.42, pitch: 0.06, zoom: 0.6, at: [-50, 71, 15], shift: [0.52, 0], tall: { zoom: -0.04, shift: [0, 0.5] } };

export function ProjectsView() {
  const { light } = useStage();
  const [filter, setFilter] = useState<Category | "All">("All");
  const [over, setOver] = useState<string | null>(null);
  useScene("/projects", "Projects", POSE);
  const list = projects.filter((p) => (filter === "All" ? inAll(p) : p.category === filter));

  useEffect(() => {
    const one = projects.find((p) => p.slug === over);
    light(one ? [folder(one)] : filter === "All" ? null : list.map(folder), one?.sky ?? null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [light, filter, over]);

  return (
    <>
    <div className="projects">
      <h1 className="sr-only">Projects</h1>
      <div className="filters" role="group" aria-label="Show">
        {(["All", ...categories] as const).map((c) => (
          <button key={c} type="button" aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
        <button type="button" onClick={() => document.getElementById("on-site")?.scrollIntoView()}>
          On-site
        </button>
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

    <section id="on-site" className="on-site" aria-label="On-site">
      <Grow shot={onSite[0]} list={onSite}>
        <h2>On-site</h2>
        <p>Photographs from built work, not renders.</p>
      </Grow>
      {/* Each row lines up by height, so upright and wide photographs stay whole. */}
      {[onSite.slice(1, 4), onSite.slice(4, 6), onSite.slice(6)].map((row) => (
        <div key={row[0].id} className="photo-row">
          {row.map((s) => {
            const { w, h } = image(s.id);
            return (
              <div key={s.id} style={{ flexGrow: w / h }}>
                <Shutter shot={s} list={onSite} sizes="(min-width: 800px) 55vw, 100vw" />
              </div>
            );
          })}
        </div>
      ))}
    </section>
    <Footer />
    </>
  );
}
