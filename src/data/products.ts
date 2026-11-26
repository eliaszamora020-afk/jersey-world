// Catálogo editable. Más adelante se puede migrar a Shopify, un CMS o una base de datos.
//
// Los nombres de equipo son genéricos (Azulgrana, Merengue, Albiceleste) hasta
// confirmar la licencia de escudos y marcas que aparecen en las fotos.

export type JerseyType = "local" | "visita" | "alterna" | "especial" | "retro";
export type Size = "S" | "M" | "L" | "XL" | "XXL";

export type Product = {
  slug: string;
  name: string;
  team: string;
  league: string;
  season: string;
  type: JerseyType;
  price: number;
  /** Unidades disponibles por talla. 0 = agotada. */
  stock: Record<Size, number>;
  images: { front: string; back?: string };
  /** Color dominante: tiñe la luz del vestidor al seleccionar la camisa. */
  color: string;
  badge?: "Nuevo" | "Más vendido" | "Últimas unidades";
};

export const SIZES: Size[] = ["S", "M", "L", "XL", "XXL"];

export const TYPE_LABEL: Record<JerseyType, string> = {
  local: "Local",
  visita: "Visita",
  alterna: "Alterna",
  especial: "Edición especial",
  retro: "Retro",
};

const img = (file: string) => `/images/jerseys/${file}.webp`;

export const products: Product[] = [
  {
    slug: "azulgrana-local-24-25",
    name: "Azulgrana Local 24/25",
    team: "Azulgrana",
    league: "Liga española",
    season: "24/25",
    type: "local",
    price: 1150,
    stock: { S: 4, M: 8, L: 6, XL: 3, XXL: 1 },
    images: { front: img("azulgrana-local") },
    color: "#a3123a",
    badge: "Más vendido",
  },
  {
    slug: "merengue-local-24-25",
    name: "Merengue Local 24/25",
    team: "Merengue",
    league: "Liga española",
    season: "24/25",
    type: "local",
    price: 1150,
    stock: { S: 3, M: 7, L: 7, XL: 4, XXL: 2 },
    images: { front: img("merengue-local") },
    color: "#e9e4da",
  },
  {
    slug: "albiceleste-edicion-10",
    name: "Albiceleste Edición 10",
    team: "Albiceleste",
    league: "Selecciones",
    season: "2026",
    type: "especial",
    price: 1450,
    stock: { S: 1, M: 2, L: 2, XL: 1, XXL: 0 },
    images: { front: img("albiceleste-especial"), back: img("albiceleste-especial-espalda") },
    color: "#7fb6e6",
    badge: "Últimas unidades",
  },
  {
    slug: "azulgrana-alterna-negra-24-25",
    name: "Azulgrana Alterna Negra",
    team: "Azulgrana",
    league: "Liga española",
    season: "24/25",
    type: "alterna",
    price: 1250,
    stock: { S: 2, M: 5, L: 5, XL: 2, XXL: 1 },
    images: { front: img("azulgrana-alterna-negra") },
    color: "#5b2bb0",
    badge: "Nuevo",
  },
  {
    slug: "merengue-alterna-rosa-24-25",
    name: "Merengue Alterna Rosa",
    team: "Merengue",
    league: "Liga española",
    season: "24/25",
    type: "alterna",
    price: 1250,
    stock: { S: 3, M: 4, L: 4, XL: 2, XXL: 0 },
    images: { front: img("merengue-alterna-rosa") },
    color: "#b8235a",
    badge: "Nuevo",
  },
  {
    slug: "azulgrana-visita-aqua-24-25",
    name: "Azulgrana Visita Aqua",
    team: "Azulgrana",
    league: "Liga española",
    season: "24/25",
    type: "visita",
    price: 1150,
    stock: { S: 2, M: 6, L: 5, XL: 3, XXL: 1 },
    images: { front: img("azulgrana-visita-aqua") },
    color: "#2fc4b2",
  },
  {
    slug: "merengue-alterna-verde-24-25",
    name: "Merengue Alterna Verde",
    team: "Merengue",
    league: "Liga española",
    season: "24/25",
    type: "alterna",
    price: 1250,
    stock: { S: 0, M: 3, L: 4, XL: 2, XXL: 1 },
    images: { front: img("merengue-alterna-verde") },
    color: "#1f5a4c",
  },
];

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function totalStock(product: Product) {
  return Object.values(product.stock).reduce((a, b) => a + b, 0);
}
