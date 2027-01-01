"use client";

import { useEffect, useState } from "react";
import { studio } from "@/data/studio";
import { SKY, type Pose } from "@/lib/tower/pose";
import { Calls, Footer } from "@/components/Chrome";
import { ContactForm } from "@/components/ContactForm";
import { useScene } from "@/components/useScene";

const POSE: Pose = { sky: SKY.night, night: 1, yaw: -0.5, pitch: 0.1, zoom: 0.02, at: [0, 108, 0], shift: [0.56, 0], tall: { zoom: -0.66, shift: [0.1, 0.5] } };

/** Shared previews block other sites inside the page, so the map shows where it can load. */
const mapWorks = () => !process.env.NEXT_PUBLIC_PREVIEW || location.protocol === "file:";

export function ContactView() {
  useScene("/contact", "Contact", POSE);
  const [map, setMap] = useState(false);
  useEffect(() => setMap(mapWorks()), []);
  return (
    <div className="contact">
      <header className="contact-open">
        <h1>
          Let’s discuss
          <br />
          your next project.
        </h1>
        <Calls whatsapp />
      </header>
      <section className="contact-form" aria-labelledby="write">
        <h2 id="write">
          Tell us
          <br />
          about it.
        </h2>
        <ContactForm />
      </section>
      <section className="find" aria-labelledby="find">
        <div>
          <h2 id="find">Find us</h2>
          <address>
            {studio.address.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </address>
          <a href={studio.maps} target="_blank" rel="noreferrer" className="pill">
            Open in Google Maps
          </a>
        </div>
        {map && (
          <iframe
            title="Map showing Kalamay Design Studio, Shiv Plaza, Palanpur"
            src={studio.mapEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        )}
      </section>
      <Footer />
    </div>
  );
}
