import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Shell } from "@/components/Chrome";
import { studio } from "@/data/studio";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const display = localFont({ src: "./fonts/unbounded.woff2", variable: "--font-display", weight: "200 900", display: "swap" });
const text = localFont({ src: "./fonts/onest.woff2", variable: "--font-text", weight: "100 900", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${studio.name}, Palanpur`, template: `%s | ${studio.name}` },
  description: studio.description,
  openGraph: {
    type: "website",
    siteName: studio.name,
    title: studio.name,
    description: `${studio.tagline} ${studio.description}`,
    images: [{ url: "/images/residence-01/10-1280.webp", width: 1280, height: 720, alt: "Dining room, Hindola Niwas" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#ef4f2a", width: "device-width", initialScale: 1 };

const business = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: studio.name,
  description: studio.description,
  email: studio.email,
  telephone: studio.people[0].tel,
  hasMap: studio.maps,
  address: {
    "@type": "PostalAddress",
    streetAddress: "G4, Shiv Plaza, Ahmedabad Highway",
    addressLocality: "Palanpur",
    addressRegion: "Gujarat",
    postalCode: "385001",
    addressCountry: "IN",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${text.variable}`} suppressHydrationWarning>
      <head>
        {/* Without JavaScript every stop is simply a section of the page. */}
        <noscript>
          <style>{".stop{position:static!important;opacity:1!important;transform:none!important;padding:4rem 1rem}.journey{position:static!important}"}</style>
        </noscript>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(business) }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
