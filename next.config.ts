import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Demo branch only: the site opens straight on the pizza case. Never merge into main.
  async redirects() {
    return [{ source: "/", destination: "/play?mode=free&archetype=cover_up&incident=pizza", permanent: false }];
  },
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
