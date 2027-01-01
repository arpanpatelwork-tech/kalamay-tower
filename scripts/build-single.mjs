/** Packs preview/dist into one HTML file with every render inside: preview/dist/kalamay.html */
import sharp from "sharp";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";

const ids = Object.keys(JSON.parse(readFileSync("data/images.json", "utf8")));
const source = (id) => ["jpg", "png"].map((e) => `source/renders/${id}.${e}`).find(existsSync);
const data = (type, buffer) => `data:${type};base64,${Buffer.from(buffer).toString("base64")}`;
const files = {
  "/tower/atlas.webp": data("image/webp", readFileSync("public/tower/atlas.webp")),
  "/logo/kalamay-logo-tight.svg": data("image/svg+xml", readFileSync("public/logo/kalamay-logo-tight.svg")),
};
await Promise.all(
  ids.map(async (id) => {
    files[id] = data("image/webp", await sharp(source(id)).resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 74, effort: 5 }).toBuffer());
  }),
);
const dir = "preview/dist/assets/";
const read = (ext) => readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => readFileSync(dir + f, "utf8")).join("\n");
const html = readFileSync("preview/dist/index.html", "utf8")
  .replace(/<script type="module"[^>]*><\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${read(".css")}</style>`)
  .replace("</body>", () => `<script>window.KALAMAY_FILES=${JSON.stringify(files)}</script><script type="module">${read(".js").replace(/<\/script/g, "<\\/script")}</script></body>`);
writeFileSync("preview/dist/kalamay.html", html);
console.log((html.length / 1e6).toFixed(1), "MB");
