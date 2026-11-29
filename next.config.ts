import type { NextConfig } from "next";

// Slugs viejos (nombres genéricos de antes de confirmar la licencia) → slugs actuales,
// para que los links ya compartidos por WhatsApp sigan funcionando.
const RENAMED: [string, string][] = [
  ["azulgrana-local-24-25", "fc-barcelona-local-24-25"],
  ["merengue-local-24-25", "real-madrid-local-24-25"],
  ["albiceleste-edicion-10", "argentina-edicion-10"],
  ["azulgrana-alterna-negra-24-25", "fc-barcelona-alterna-negra-24-25"],
  ["merengue-alterna-rosa-24-25", "real-madrid-alterna-rosa-24-25"],
  ["azulgrana-visita-aqua-24-25", "fc-barcelona-visita-aqua-24-25"],
  ["merengue-alterna-verde-24-25", "real-madrid-alterna-verde-24-25"],
  ["papaya-81-desierto", "mclaren-piastri-81-crema"],
  ["toros-1-blanca", "red-bull-verstappen-1-blanca"],
  ["papaya-edicion-mexico", "mclaren-estampado-floral"],
  ["toros-1-trucker-marino", "red-bull-verstappen-1-trucker"],
  ["papaya-4-las-vegas", "mclaren-norris-4-las-vegas"],
  ["papaya-81-japon", "mclaren-piastri-81-japon"],
  ["papaya-edicion-miami", "mclaren-edicion-miami"],
  ["papaya-equipo", "mclaren-equipo-papaya"],
  ["cavallino-16-rayas", "ferrari-leclerc-16-miami"],
  ["toros-11-palmeras", "red-bull-perez-11-miami"],
  ["flechas-edicion-mexico", "mercedes-amg-edicion-mexico"],
  ["papaya-edicion-australia", "mclaren-edicion-australia"],
];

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
  async redirects() {
    return RENAMED.map(([from, to]) => ({ source: `/producto/${from}`, destination: `/producto/${to}`, permanent: true }));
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
