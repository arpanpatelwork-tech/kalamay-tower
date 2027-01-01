"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import tower from "@/data/tower.json";
import { nav, studio } from "@/data/studio";
import { asset } from "@/lib/images";
import { StageProvider } from "./Stage";
import { TLink } from "./TLink";

export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="273 121 174 253" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={tower.mark} />
    </svg>
  );
}

export function Calls({ whatsapp = false }: { whatsapp?: boolean }) {
  return (
    <ul className="calls">
      {studio.people.map((p) => (
        <li key={p.tel}>
          <b>{p.name}</b>
          <a href={`tel:${p.tel}`} aria-label={`Call ${p.name}, ${p.phone}`}>
            {p.phone}
          </a>
          {whatsapp && (
            <a href={p.whatsapp} target="_blank" rel="noreferrer" aria-label={`WhatsApp ${p.name}`}>
              WhatsApp
            </a>
          )}
        </li>
      ))}
      <li>
        <b>Write</b>
        <a href={`mailto:${studio.email}`}>{studio.email}</a>
      </li>
      <li>
        <b>Visit</b>
        <a href={studio.maps} target="_blank" rel="noreferrer">
          G4, Shiv Plaza, Palanpur
        </a>
      </li>
    </ul>
  );
}

function Header() {
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  const menu = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);

  // On long pages the bar steps aside going down and comes back going up.
  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const y = scrollY;
      if (Math.abs(y - last) < 6) return;
      bar.current!.dataset.bar = y < innerHeight * 0.6 ? "" : y > last ? "away" : "solid";
      last = y;
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  const links = (close?: () => void) =>
    nav.map((n) => (
      <TLink key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? "page" : undefined} onClick={close}>
        {n.label}
      </TLink>
    ));
  return (
    <header ref={bar} className="bar">
      <TLink href="/" className="brand" aria-label={`${studio.name}, home`}>
        <Mark />
        <span>
          <b>{studio.short}</b>
          Design Studio
        </span>
      </TLink>
      <nav className="links" aria-label="Main">
        {links()}
      </nav>
      <button type="button" className="pill menu-button" onClick={() => menu.current!.showModal()}>
        Menu
      </button>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <button type="button" className="pill" onClick={() => menu.current!.close()}>
          Close
        </button>
        <nav aria-label="Menu">
          <TLink href="/" aria-current={pathname === "/" ? "page" : undefined} onClick={() => menu.current!.close()}>
            Home
          </TLink>
          {links(() => menu.current!.close())}
        </nav>
      </dialog>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <img src={asset("/logo/kalamay-logo-tight.svg")} alt={studio.name} width={643} height={468} loading="lazy" />
      <Calls />
    </footer>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <StageProvider>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
    </StageProvider>
  );
}
