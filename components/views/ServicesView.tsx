"use client";

import { services } from "@/data/studio";
import { SKY, type Pose } from "@/lib/tower/pose";
import { Calls } from "@/components/Chrome";
import { Journey, type Stop } from "@/components/Journey";
import { TLink } from "@/components/TLink";

/** Each service does something to the tower that shows what it means. */
const POSES: Record<string, Pose> = {
  architecture: { sky: SKY.petrol, wire: 1, yaw: 0.78, pitch: 0.24, zoom: 0.06, at: [0, 112, 0], shift: [0.52, 0] },
  interiors: { sky: SKY.marigold, window: "residence-01/09" },
  exteriors: { sky: SKY.marigold, yaw: -0.98, pitch: 0.06, zoom: 0.95, at: [-44, 92, 0], shift: [0.36, 0], tall: { zoom: 0.15, shift: [0, 0.4] } },
  furniture: { sky: SKY.rose, window: "chair-01/angle" },
};

const STOPS: Stop[] = [
  ...services.map((s) => ({
    label: s.name,
    pose: POSES[s.id],
    content: (
      <>
        <h2>{s.name}</h2>
        <p className="lead">{s.scope}</p>
        <p>{s.line}</p>
      </>
    ),
  })),
  {
    label: "Start",
    pose: { sky: SKY.vermilion, yaw: 0.5, pitch: 0.12, zoom: -0.02, at: [0, 104, 0], shift: [0.6, 0], tall: { zoom: -0.62, shift: [0.1, 0.46] } },
    content: (
      <>
        <h2>
          What shall
          <br />
          we design?
        </h2>
        <Calls />
        <TLink href="/contact" className="pill">
          Tell us about it
        </TLink>
      </>
    ),
  },
];

export function ServicesView() {
  return <Journey id="/services" word="Services" title="Services" stops={STOPS} />;
}
