import type { NextConfig } from "next";

/** `npm run build:static` writes plain files to out/ for hosts without Node.js. */
const isStatic = process.env.STATIC_EXPORT === "1";

const config: NextConfig = {
  reactStrictMode: true,
  // No round Next.js badge over the page on localhost.
  devIndicators: false,
  poweredByHeader: false,
  // Lets phones and other computers on the same network use `npm run dev`.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*"],
  // The mail endpoint (route.api.ts) needs a server, so static builds leave it out.
  pageExtensions: isStatic ? ["tsx", "ts"] : ["tsx", "api.ts", "ts"],
  ...(isStatic
    ? { output: "export", trailingSlash: true, env: { NEXT_PUBLIC_NO_SERVER: "1" } }
    : {
        async headers() {
          return [
            {
              source: "/images/:path*",
              headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
            },
          ];
        },
      }),
};

export default config;
