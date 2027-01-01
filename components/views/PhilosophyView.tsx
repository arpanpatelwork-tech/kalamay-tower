"use client";

import { principles } from "@/data/studio";
import { SKY, type Pose } from "@/lib/tower/pose";
import { Journey, type Stop } from "@/components/Journey";
import { TLink } from "@/components/TLink";

/** The tower acts out each principle. */
const POSES: Record<(typeof principles)[number]["name"], Pose> = {
  Form: { sky: SKY.sand, shade: 1, yaw: 0, zoom: 0.04, at: [0, 118, 0], shift: [0.38, 0] },
  Function: { sky: SKY.marigold, run: 1, yaw: -0.3, pitch: 0.08, zoom: 1.02, at: [-50, 68, 15], shift: [0.5, 0], tall: { zoom: 0.35, shift: [0, 0.34] } },
  Material: { sky: SKY.marigold, window: "residence-02/05" },
  Light: { sky: SKY.night, night: 1, yaw: 0.5, pitch: 0.14, zoom: 0.55, at: [34, 66, 0], shift: [0.58, 0], tall: { zoom: 0.05, shift: [0, 0.3] } },
  Space: { sky: SKY.petrol, burst: 1, yaw: 0.62, pitch: 0.14, zoom: -0.2, at: [20, 110, 0], shift: [0.3, 0] },
  Detail: { sky: SKY.vermilion, yaw: 0.62, pitch: 0.3, zoom: 1.75, at: [58, 62, 0], shift: [0.6, 0], tall: { zoom: 1.5, at: [58, 66, 0], shift: [0, 0.42] } },
};

const STOPS: Stop[] = [
  ...principles.map((p) => ({
    label: p.name,
    pose: POSES[p.name],
    content: (
      <>
        <h2>{p.name}</h2>
        <p>{p.text}</p>
      </>
    ),
  })),
  {
    label: "The work",
    pose: { sky: SKY.vermilion, yaw: -0.5, pitch: 0.1, zoom: 0.9, at: [-40, 80, 15], shift: [0.44, 0], tall: { zoom: 0.35, shift: [0, 0.34] } },
    content: (
      <>
        <h2>
          See it
          <br />
          in the rooms.
        </h2>
        <TLink href="/projects" className="pill">
          All projects
        </TLink>
      </>
    ),
  },
];

export function PhilosophyView() {
  return <Journey id="/philosophy" word="Philosophy" title="Philosophy" stops={STOPS} />;
}
