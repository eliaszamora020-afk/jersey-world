import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // AVIF pesa ~20–30 % menos que WebP en fotos de producto
  images: { formats: ["image/avif", "image/webp"] },
  partialPrefetching: true,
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
