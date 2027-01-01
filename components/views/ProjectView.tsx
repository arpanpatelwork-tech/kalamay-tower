"use client";

import { useMemo } from "react";
import { neighbours, shotCount, shotsOf, type Project } from "@/data/projects";
import { inkOn, type Pose } from "@/lib/tower/pose";
import { Footer } from "@/components/Chrome";
import { Grow, Shutter } from "@/components/Grow";
import { Render } from "@/components/Render";
import { TLink } from "@/components/TLink";
import { Turntable } from "@/components/Turntable";
import { useScene } from "@/components/useScene";

export function ProjectView({ project: p }: { project: Project }) {
  const pose = useMemo<Pose>(() => ({ sky: p.sky, window: p.cover }), [p]);
  useScene(`/projects/${p.slug}`, p.kind.split(" ")[0], pose);
  const all = shotsOf(p);
  const { next } = neighbours(p.slug);
  const colours = { "--sky": p.sky, "--ink": inkOn(p.sky) } as React.CSSProperties;

  return (
    <article className="project" style={colours}>
      {/* The picture behind this heading is the window the tower has just flown through. */}
      <header className="project-open">
        <div className="project-flat">
          <Render id={p.cover} alt="" sizes="100vw" priority />
        </div>
        <h1>{p.name}</h1>
        <p>
          {p.kind}, {shotCount(p)} views
        </p>
      </header>

      <div className="project-body">
        <section className="project-intro">
          <h2>{p.headline}</h2>
          <div>
            <p className="lead">{p.intro}</p>
            <ul className="palette" aria-label="Colours taken from the renders">
              {p.palette.map((c) => (
                <li key={c} style={{ background: c }} />
              ))}
            </ul>
          </div>
          {p.chapters.length > 1 && (
            <nav aria-label="Rooms">
              {p.chapters.map((c) => (
                <a
                  key={c.id}
                  href={`#${c.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById(c.id)?.scrollIntoView();
                  }}
                >
                  {c.title}
                </a>
              ))}
            </nav>
          )}
        </section>

        {p.views && <Turntable views={p.views} name={p.name} />}

        {p.chapters.map((c) => {
          const [lead, ...rest] = c.shots;
          return (
            <section key={c.id} id={c.id} className="chapter">
              <Grow shot={lead} list={all}>
                <h2>{c.title}</h2>
                {c.text && <p>{c.text}</p>}
              </Grow>
              {rest.length > 0 && (
                <div className="wall" data-count={rest.length}>
                  {rest.map((s) => (
                    <Shutter key={s.id} shot={s} list={all} sizes="(min-width: 800px) 60vw, 100vw" />
                  ))}
                </div>
              )}
            </section>
          );
        })}

        <TLink href={`/projects/${next.slug}`} className="next" style={{ "--sky": next.sky, "--ink": inkOn(next.sky) } as React.CSSProperties}>
          <span>
            Next
            <strong>{next.name}</strong>
          </span>
          <Render id={next.cover} alt="" sizes="(min-width: 800px) 50vw, 100vw" />
        </TLink>
        <Footer />
      </div>
    </article>
  );
}
