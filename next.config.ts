import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Photos are sent one at a time, already shrunk by the browser.
  experimental: { serverActions: { bodySizeLimit: "1.5mb" } },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
