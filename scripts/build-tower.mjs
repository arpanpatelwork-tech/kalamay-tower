/**
 * Prepares the 3D tower: every render as a small square in one picture (public/tower/atlas.webp)
 * and the official logo outline split into building, lamp and windows (data/tower.json).
 */
import sharp from "sharp";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

// The tower holds the renders; site photographs have their own section on the Projects page.
const ids = Object.keys(JSON.parse(readFileSync("data/images.json", "utf8"))).filter((id) => !id.startsWith("on-site/"));
const TILE = 256;
const COLS = 10;
const rows = Math.ceil(ids.length / COLS);
const file = (id) => ["jpg", "png"].map((e) => `source/renders/${id}.${e}`).find(existsSync);
const tiles = await Promise.all(
  ids.map(async (id, i) => ({
    input: await sharp(file(id)).flatten({ background: "#f4efe6" }).resize(TILE, TILE, { fit: "cover" }).toBuffer(),
    left: (i % COLS) * TILE,
    top: Math.floor(i / COLS) * TILE,
  })),
);
mkdirSync("public/tower", { recursive: true });
await sharp({ create: { width: TILE * COLS, height: TILE * rows, channels: 3, background: "#000" } })
  .composite(tiles)
  .webp({ quality: 80 })
  .toFile("public/tower/atlas.webp");

const mark = readFileSync("public/logo/kalamay-mark.svg", "utf8").match(/ d="([^"]+)"/)[1];
const parts = mark.split(/(?=M )/).filter((p) => p.trim());
// Shape 0 and its hole 114 are the hanging lamp; the rest is the building and its windows.
const LAMP = [0, 114];
const body = parts.filter((_, i) => !LAMP.includes(i));
const box = (d) => {
  const n = d.match(/-?\d+\.?\d*/g).map(Number);
  const x = n.filter((_, i) => i % 2 === 0);
  const y = n.filter((_, i) => i % 2 === 1);
  return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)].map((v) => +v.toFixed(2));
};
const windows = body
  .slice(1)
  .map(box)
  .filter((b) => b[2] < 332 && b[1] > 230)
  .sort((a, b) => Math.round(a[1] / 5) - Math.round(b[1] / 5) || a[0] - b[0]);
writeFileSync("data/tower.json", JSON.stringify({ ids, cols: COLS, rows, mark, body: body.join(" "), lamp: LAMP.map((i) => parts[i]).join(" "), windows }));
console.log(ids.length, "renders,", windows.length, "windows");
