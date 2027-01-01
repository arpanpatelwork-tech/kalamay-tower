/** Builds the whole site as plain files in out/, for any web host. Works on Windows too. */
import { rmSync } from "node:fs";
import { spawnSync } from "node:child_process";

const { status } = spawnSync(process.execPath, ["node_modules/next/dist/bin/next", "build"], {
  stdio: "inherit",
  env: { ...process.env, STATIC_EXPORT: "1" },
});
// A sitemap without the real address would mislead search engines.
if (!process.env.NEXT_PUBLIC_SITE_URL) for (const f of ["sitemap.xml", "robots.txt"]) rmSync(`out/${f}`, { force: true });
process.exit(status ?? 1);
