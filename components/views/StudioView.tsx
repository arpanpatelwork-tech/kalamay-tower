"use client";

import { studio } from "@/data/studio";
import { SKY } from "@/lib/tower/pose";
import { Journey, type Stop } from "@/components/Journey";
import { TLink } from "@/components/TLink";

const STOPS: Stop[] = [
  {
    label: "The studio",
    pose: { sky: SKY.rose, yaw: -0.62, pitch: 0, zoom: 0.5, at: [0, 176, 0], shift: [0.58, 0], tall: { zoom: -0.25, at: [0, 130, 0], shift: [0, 0.42] } },
    content: (
      <>
        <h2>
          Spaces that
          <br />
          speak beyond
          <br />
          design.
        </h2>
        <p>{studio.description}</p>
      </>
    ),
  },
  {
    label: "The people",
    pose: { sky: SKY.marigold, yaw: 2.5, pitch: 0.12, zoom: 0.06, at: [0, 110, 0], shift: [0.4, 0], tall: { zoom: -0.55, shift: [0, 0.5] } },
    content: (
      <>
        <h2>
          Two people
          <br />
          to talk to.
        </h2>
        <ul className="people">
          {studio.people.map((p) => (
            <li key={p.tel}>
              <b>{p.name}</b>
              <span>Principal</span>
              <a href={`tel:${p.tel}`} aria-label={`Call ${p.name}, ${p.phone}`}>
                {p.phone}
              </a>
              <a href={p.whatsapp} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${p.name}`}>
                WhatsApp
              </a>
            </li>
          ))}
        </ul>
      </>
    ),
  },
  {
    label: "The address",
    pose: { sky: SKY.petrol, yaw: 0.5, pitch: 0.95, zoom: 0.05, at: [0, 60, 0], shift: [0.4, 0], tall: { zoom: -0.5, shift: [0, 0.45] } },
    content: (
      <>
        <h2>
          In Palanpur,
          <br />
          Gujarat.
        </h2>
        <address>{studio.address.slice(0, 3).join(", ")}</address>
        <a href={studio.maps} target="_blank" rel="noreferrer" className="pill">
          Open in Google Maps
        </a>
      </>
    ),
  },
  {
    label: "The thinking",
    pose: { sky: SKY.night, night: 1, yaw: 0.4, pitch: 0.1, zoom: 0.3, at: [20, 90, 0], shift: [0.58, 0], tall: { zoom: -0.3, shift: [0, 0.36] } },
    content: (
      <>
        <h2>
          Six principles,
          <br />
          one building.
        </h2>
        <p>Form, function, material, light, space and detail.</p>
        <TLink href="/philosophy" className="pill">
          Read the philosophy
        </TLink>
      </>
    ),
  },
];

export function StudioView() {
  return <Journey id="/studio" word="Studio" title="Studio" stops={STOPS} />;
}
