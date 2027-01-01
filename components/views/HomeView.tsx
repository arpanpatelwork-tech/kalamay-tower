"use client";

import { studio } from "@/data/studio";
import { findShot } from "@/data/projects";
import { SKY } from "@/lib/tower/pose";
import { Calls } from "@/components/Chrome";
import { Journey, type Stop } from "@/components/Journey";
import { Next } from "@/components/Next";
import { TLink } from "@/components/TLink";

const room = (label: string, id: string, sky: string): Stop => {
  const { project } = findShot(id);
  return {
    label,
    pose: { window: id, sky },
    content: (
      <>
        <h2>{label}</h2>
        <p>{project.name}</p>
        <TLink href={`/projects/${project.slug}`} className="pill">
          See the project
        </TLink>
      </>
    ),
  };
};

const STOPS: Stop[] = [
  {
    label: "Kalamay",
    pose: { sky: SKY.vermilion, zoom: 0.02, at: [0, 120, 0], run: 0.75 },
    content: (
      <>
        <p className="lead">{studio.tagline}</p>
        <Next>
          <span className="with-mouse">Scroll once</span>
          <span className="with-finger">Swipe up</span>
        </Next>
      </>
    ),
  },
  {
    label: "The building",
    pose: { sky: SKY.vermilion, yaw: 0.72, pitch: 0.16, zoom: 0.1, at: [0, 112, 0], shift: [0.24, 0] },
    content: (
      <>
        <h2>
          The logo is
          <br />a building.
        </h2>
        <p>Drag to turn it.</p>
      </>
    ),
  },
  {
    label: "The windows",
    pose: { sky: SKY.vermilion, yaw: -0.5, pitch: 0.1, zoom: 1.42, at: [-50, 68, 15], shift: [0.24, 0], tall: { zoom: 0.62, shift: [0, 0.34] } },
    content: (
      <>
        <h2>
          Every window
          <br />
          is a room.
        </h2>
        <p>Open any of the 70, or keep scrolling.</p>
      </>
    ),
  },
  room("Living", "residence-01/06", SKY.marigold),
  room("Kitchen", "residence-01/11", SKY.marigold),
  room("Bedroom", "residence-02/20", SKY.petrol),
  room("Office", "office-shiv-plaza/09", SKY.petrol),
  {
    label: "Contact",
    pose: { sky: SKY.night, night: 1, yaw: -0.42, pitch: 0.1, zoom: -0.02, at: [0, 104, 0], shift: [0.6, 0], tall: { zoom: -0.62, shift: [0.1, 0.46] } },
    content: (
      <>
        <h2>
          Let’s discuss
          <br />
          your next project.
        </h2>
        <Calls />
        <TLink href="/contact" className="pill">
          Write to us
        </TLink>
      </>
    ),
  },
];

export function HomeView() {
  return <Journey id="/" word="Kalamay" title={studio.name} stops={STOPS} />;
}
