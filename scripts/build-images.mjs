/**
 * Turns source/renders/<project>/<shot>.(png|jpg) into responsive WebP files in
 * public/images and writes data/images.json (size, widths, average colour).
 * Run with `npm run images` after adding or replacing a render.
 */
import sharp from "sharp";
import { mkdir, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

const SRC = "source/renders";
const OUT = "public/images";
const WIDTHS = [720, 1280, 1920, 2560, 3840];
/** Cut-outs keep their transparency; every other render is flattened on white. */
const CUTOUTS = new Set(["office-shiv-plaza/06", "office-shiv-plaza/08"]);
const manifest = {};

const mtime = (file) => stat(file).then((s) => s.mtimeMs, () => 0);

for (const project of (await readdir(SRC)).sort()) {
  await mkdir(path.join(OUT, project), { recursive: true });
  for (const file of (await readdir(path.join(SRC, project))).sort()) {
    const input = path.join(SRC, project, file);
    const name = path.parse(file).name;
    const { width, height } = await sharp(input).metadata();
    const widths = WIDTHS.filter((w) => w < width).concat(width);
    const cutout = CUTOUTS.has(`${project}/${name}`);
    const open = () => (cutout ? sharp(input) : sharp(input).flatten({ background: "#fff" }));
    const changed = await mtime(input);
    await Promise.all(
      widths.map(async (w) => {
        const out = path.join(OUT, project, `${name}-${w}.webp`);
        if ((await mtime(out)) > changed) return;
        await open()
          .resize({ width: w })
          .webp({ quality: w === width ? 88 : 80, effort: 5, smartSubsample: true })
          .toFile(out);
      }),
    );
    const [r, g, b] = await open().resize(1, 1).removeAlpha().raw().toBuffer();
    manifest[`${project}/${name}`] = {
      w: width,
      h: height,
      widths,
      color: cutout ? "transparent" : `rgb(${r} ${g} ${b})`,
    };
  }
}
await writeFile("data/images.json", JSON.stringify(manifest, null, 1));
console.log(Object.keys(manifest).length, "renders");
