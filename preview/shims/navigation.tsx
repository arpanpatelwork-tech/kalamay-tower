import { useMemo, useSyncExternalStore } from "react";
import { projects } from "@/data/projects";
import { nav } from "@/data/studio";

const paths = ["/", ...nav.map((n) => n.href as string), ...projects.map((p) => `/projects/${p.slug}`)];
export const toHash = (path: string) => `#${path.split("#")[0].split("/").pop() || "home"}`;

let current = "/";
const listeners = new Set<() => void>();
const read = () => {
  const match = location.hash ? paths.find((p) => toHash(p) === location.hash) : "/";
  if (match && match !== current) {
    current = match;
    listeners.forEach((l) => l());
  }
};
read();
window.addEventListener("hashchange", read);

export const usePathname = () =>
  useSyncExternalStore(
    (l) => (listeners.add(l), () => void listeners.delete(l)),
    () => current,
  );
export const useRouter = () =>
  useMemo(
    () => ({
      prefetch: () => {},
      push: (href: string) => {
        location.hash = toHash(href);
        read();
      },
    }),
    [],
  );
