import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

/*
 * Cache Components stays off on purpose. Every page is static, so it adds
 * nothing here, and it keeps earlier pages hidden in the DOM. Two project pages
 * would then both contain an element with the id "demo".
 */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The Docker image needs a self-contained server. `npm start` does not support it.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
