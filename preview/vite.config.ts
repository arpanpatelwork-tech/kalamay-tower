/**
 * Builds the same components as one page with #hash routes. scripts/build-single.mjs then packs it,
 * with every picture inside, into one file that opens with a double-click. The real site is the Next app.
 */
import path from "node:path";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { defineConfig } from "vite";

const here = (p: string) => path.resolve(import.meta.dirname, p);

export default defineConfig({
  root: here("."),
  base: "./",
  publicDir: false,
  plugins: [react(), tailwind()],
  define: { "process.env.NEXT_PUBLIC_PREVIEW": JSON.stringify("1"), "process.env.NEXT_PUBLIC_NO_SERVER": JSON.stringify("1") },
  resolve: {
    alias: {
      "next/navigation": here("shims/navigation.tsx"),
      "next/link": here("shims/link.tsx"),
      "@": here(".."),
    },
  },
  build: {
    outDir: here("dist"),
    emptyOutDir: true,
    assetsInlineLimit: 1e7,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 2000,
    rollupOptions: { output: { codeSplitting: false } },
  },
});
