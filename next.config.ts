import type { NextConfig } from "next";

// Slugs viejos (nombres genéricos de antes de confirmar la licencia) → slugs actuales,
// para que los links ya compartidos por WhatsApp sigan funcionando.
const RENAMED: [string, string][] = [
  ["azulgrana-local-24-25", "fc-barcelona-local-25-26-lamine-yamal"],
  ["fc-barcelona-local-24-25", "fc-barcelona-local-25-26-lamine-yamal"],
  ["real-madrid-local-25-26-trent", "real-madrid-local-25-26"],
  ["real-madrid-local-25-26-vini-jr", "real-madrid-local-25-26"],
  ["merengue-local-24-25", "real-madrid-local-26-27"],
  ["albiceleste-edicion-10", "argentina-edicion-10"],
  ["azulgrana-alterna-negra-24-25", "fc-barcelona-alterna-negra-26-27"],
  ["merengue-alterna-rosa-24-25", "real-madrid-alterna-rosa-26-27"],
  ["azulgrana-visita-aqua-24-25", "fc-barcelona-visita-aqua-26-27"],
  ["merengue-alterna-verde-24-25", "real-madrid-alterna-verde-26-27"],
  ["papaya-81-desierto", "mclaren-oscar-piastri-gp-mexico-2025"],
  ["toros-1-blanca", "red-bull-max-verstappen-gp-japon-2024"],
  ["papaya-edicion-mexico", "mclaren-gp-mexico-2025"],
  ["toros-1-trucker-marino", "red-bull-max-verstappen-2024"],
  ["papaya-4-las-vegas", "mclaren-lando-norris-gp-las-vegas-2025"],
  ["papaya-81-japon", "mclaren-oscar-piastri-gp-japon-2025"],
  ["papaya-edicion-miami", "mclaren-gp-miami-2025"],
  ["papaya-equipo", "mclaren-teamline-papaya"],
  ["cavallino-16-rayas", "ferrari-charles-leclerc-edicion-especial-monaco"],
  ["toros-11-palmeras", "red-bull-sergio-perez-gp-miami-2024"],
  ["flechas-edicion-mexico", "mercedes-george-russell-gp-mexico-2024"],
  ["papaya-edicion-australia", "mclaren-oscar-piastri-gp-australia-2025"],
  ["mclaren-piastri-81-crema", "mclaren-oscar-piastri-gp-mexico-2025"],
  ["red-bull-verstappen-1-blanca", "red-bull-max-verstappen-gp-japon-2024"],
  ["mclaren-estampado-floral", "mclaren-gp-mexico-2025"],
  ["red-bull-verstappen-1-trucker", "red-bull-max-verstappen-2024"],
  ["mclaren-norris-4-las-vegas", "mclaren-lando-norris-gp-las-vegas-2025"],
  ["mclaren-piastri-81-japon", "mclaren-oscar-piastri-gp-japon-2025"],
  ["mclaren-edicion-miami", "mclaren-gp-miami-2025"],
  ["mclaren-equipo-papaya", "mclaren-teamline-papaya"],
  ["ferrari-leclerc-16-miami", "ferrari-charles-leclerc-edicion-especial-monaco"],
  ["red-bull-perez-11-miami", "red-bull-sergio-perez-gp-miami-2024"],
  ["mercedes-amg-edicion-mexico", "mercedes-george-russell-gp-mexico-2024"],
  ["mclaren-edicion-australia", "mclaren-oscar-piastri-gp-australia-2025"],
  ["real-madrid-local-24-25", "real-madrid-local-26-27"],
  ["fc-barcelona-alterna-negra-24-25", "fc-barcelona-alterna-negra-26-27"],
  ["real-madrid-alterna-rosa-24-25", "real-madrid-alterna-rosa-26-27"],
  ["fc-barcelona-visita-aqua-24-25", "fc-barcelona-visita-aqua-26-27"],
  ["real-madrid-alterna-verde-24-25", "real-madrid-alterna-verde-26-27"],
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
  // PGlite (base local) carga su .wasm desde node_modules: no se empaqueta
  serverExternalPackages: ["@electric-sql/pglite"],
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
