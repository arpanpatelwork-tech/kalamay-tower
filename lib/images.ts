import manifest from "@/data/images.json";

type Entry = { w: number; h: number; widths: number[]; color: string };
const entries = manifest as Record<string, Entry>;

/** The single-file version carries its pictures inside the page. */
const packed = (): Record<string, string> | undefined => (globalThis as { KALAMAY_FILES?: Record<string, string> }).KALAMAY_FILES;

export const asset = (path: string) => packed()?.[path] ?? path;

export function image(id: string) {
  const entry = entries[id];
  if (!entry) throw new Error(`Unknown render "${id}". Run npm run images.`);
  const inside = packed()?.[id];
  const url = (w: number) => inside ?? `/images/${id}-${w}.webp`;
  const pick = (w: number) => entry.widths.find((x) => x >= w) ?? entry.widths[entry.widths.length - 1];
  return {
    ...entry,
    at: (w: number) => url(pick(Math.min(w, 2560))),
    src: url(pick(1280)),
    srcSet: inside ? undefined : entry.widths.map((w) => `${url(w)} ${w}w`).join(", "),
  };
}
