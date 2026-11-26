import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // AVIF pesa ~20–30 % menos que WebP en fotos de producto
  images: { formats: ["image/avif", "image/webp"] },
  // Las vistas previas para compartir leen estos PNG en el servidor
  outputFileTracingIncludes: {
    "/opengraph-image": ["./assets/og/**/*"],
    "/producto/*/opengraph-image": ["./assets/og/**/*"],
  },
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
