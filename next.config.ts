import type { NextConfig } from "next";
import securityHeaders from "./security-headers.json";

/*
 * The build has three forms: the default for `npm start`, "standalone" for the
 * Docker image, and "export" for a host that only serves files.
 */
const output = process.env.BUILD_OUTPUT as NextConfig["output"];

/*
 * Cache Components stays off on purpose. Every page is static, so it adds
 * nothing here, and it keeps earlier pages hidden in the DOM. Two project pages
 * would then both contain an element with the id "demo".
 */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  output,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Without a Next.js server, scripts/build-static.mjs passes these to the host.
  headers:
    output === "export"
      ? undefined
      : async () => [
          {
            source: "/:path*",
            headers: Object.entries(securityHeaders).map(([key, value]) => ({
              key,
              value,
            })),
          },
        ],
};

export default nextConfig;
