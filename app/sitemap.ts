import type { MetadataRoute } from "next";
import { nav } from "@/data/studio";
import { projects } from "@/data/projects";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...nav.map((n) => n.href), ...projects.map((p) => `/projects/${p.slug}`)].map((path) => ({ url: new URL(path, siteUrl).href }));
}
