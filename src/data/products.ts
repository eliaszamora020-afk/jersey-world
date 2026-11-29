// Catálogo editable. Más adelante se puede migrar a Shopify, un CMS o una base de datos.
//
// Nombres reales de equipos y marcas: el cliente confirmó que tiene la licencia (2026-11-28).
// Si se cambia un slug, agregar la redirección del viejo en next.config.ts.

export type Category = "camisa" | "gorra";
export type JerseyType = "local" | "visita" | "alterna" | "especial" | "retro";
export type CapType = "equipo" | "piloto" | "gran-premio";
export type ProductType = JerseyType | CapType;
export type Size = "S" | "M" | "L" | "XL" | "Única";

export type Product = {
  slug: string;
  category: Category;
  name: string;
  team: string;
  league: string;
  season: string;
  type: ProductType;
  price: number;
  /** Unidades disponibles por talla (solo las tallas que maneja el producto). 0 = agotada. */
  stock: Partial<Record<Size, number>>;
  images: { front: string; back?: string };
  /** Color dominante: tiñe la luz del vestidor al seleccionar la camisa. */
  color: string;
  /** Colores del nombre y número estampados en la espalda (relleno y borde). Solo camisas. */
  print?: { fill: string; outline: string };
  badge?: "Nuevo" | "Más vendido" | "Últimas unidades";
};

/** Todas las tallas, en orden. Cada producto usa las suyas (ver `sizesOf`). */
export const SIZES: Size[] = ["S", "M", "L", "XL", "Única"];

export const TYPE_LABEL: Record<ProductType, string> = {
  local: "Local",
  visita: "Visita",
  alterna: "Alterna",
  especial: "Edición especial",
  retro: "Retro",
  equipo: "Gorra de equipo",
  piloto: "Gorra de piloto",
  "gran-premio": "Edición Gran Premio",
};

export const CATEGORY_LABEL: Record<Category, { one: string; many: string }> = {
  camisa: { one: "camisa", many: "camisas" },
  gorra: { one: "gorra", many: "gorras" },
};

const img = (file: string) => `/images/jerseys/${file}.webp`;
// Los archivos de imagen conservan sus nombres originales (no tienen que coincidir con el slug)
const cap = (file: string) => `/images/gorras/${file}.webp`;

export const products: Product[] = [
  {
    category: "camisa",
    slug: "fc-barcelona-local-24-25",
    name: "FC Barcelona Local 24/25",
    team: "FC Barcelona",
    league: "LaLiga",
    season: "24/25",
    type: "local",
    price: 1150,
    stock: { S: 4, M: 8, L: 6, XL: 3 },
    images: { front: img("azulgrana-local") },
    color: "#a3123a",
    print: { fill: "#f5c84b", outline: "#0f1a4a" },
    badge: "Más vendido",
  },
  {
    category: "camisa",
    slug: "real-madrid-local-24-25",
    name: "Real Madrid Local 24/25",
    team: "Real Madrid",
    league: "LaLiga",
    season: "24/25",
    type: "local",
    price: 1150,
    stock: { S: 3, M: 7, L: 7, XL: 4 },
    images: { front: img("merengue-local") },
    color: "#e9e4da",
    print: { fill: "#1d4a3a", outline: "#ffffff" },
  },
  {
    category: "camisa",
    slug: "argentina-edicion-10",
    name: "Argentina Edición 10",
    team: "Argentina",
    league: "Selecciones",
    season: "2026",
    type: "especial",
    price: 1450,
    stock: { S: 1, M: 2, L: 2, XL: 1 },
    images: { front: img("albiceleste-especial"), back: img("albiceleste-especial-espalda") },
    color: "#7fb6e6",
    print: { fill: "#d9a520", outline: "#1b1b1b" },
    badge: "Últimas unidades",
  },
  {
    category: "camisa",
    slug: "fc-barcelona-alterna-negra-24-25",
    name: "FC Barcelona Alterna Negra",
    team: "FC Barcelona",
    league: "LaLiga",
    season: "24/25",
    type: "alterna",
    price: 1250,
    stock: { S: 2, M: 5, L: 5, XL: 2 },
    images: { front: img("azulgrana-alterna-negra") },
    color: "#5b2bb0",
    print: { fill: "#f3c13a", outline: "#1a0d33" },
    badge: "Nuevo",
  },
  {
    category: "camisa",
    slug: "real-madrid-alterna-rosa-24-25",
    name: "Real Madrid Alterna Rosa",
    team: "Real Madrid",
    league: "LaLiga",
    season: "24/25",
    type: "alterna",
    price: 1250,
    stock: { S: 3, M: 4, L: 4, XL: 2 },
    images: { front: img("merengue-alterna-rosa") },
    color: "#b8235a",
    print: { fill: "#f4ead8", outline: "#7a1236" },
    badge: "Nuevo",
  },
  {
    category: "camisa",
    slug: "fc-barcelona-visita-aqua-24-25",
    name: "FC Barcelona Visita Aqua",
    team: "FC Barcelona",
    league: "LaLiga",
    season: "24/25",
    type: "visita",
    price: 1150,
    stock: { S: 2, M: 6, L: 5, XL: 3 },
    images: { front: img("azulgrana-visita-aqua") },
    color: "#2fc4b2",
    print: { fill: "#16246b", outline: "#ffffff" },
  },
  {
    category: "camisa",
    slug: "real-madrid-alterna-verde-24-25",
    name: "Real Madrid Alterna Verde",
    team: "Real Madrid",
    league: "LaLiga",
    season: "24/25",
    type: "alterna",
    price: 1250,
    stock: { S: 0, M: 3, L: 4, XL: 2 },
    images: { front: img("merengue-alterna-verde") },
    color: "#1f5a4c",
    print: { fill: "#f4ead8", outline: "#0d2b24" },
  },

  // Gorras: precios y stock provisionales hasta que el cliente los confirme
  {
    category: "gorra",
    slug: "mclaren-piastri-81-crema",
    name: "McLaren Piastri #81 Crema",
    team: "McLaren",
    league: "Fórmula 1",
    season: "2025",
    type: "piloto",
    price: 1050,
    stock: { Única: 6 },
    images: { front: cap("papaya-81-desierto") },
    color: "#3fbfa6",
  },
  {
    category: "gorra",
    slug: "red-bull-verstappen-1-blanca",
    name: "Red Bull Verstappen #1 Blanca",
    team: "Red Bull Racing",
    league: "Fórmula 1",
    season: "2025",
    type: "piloto",
    price: 1050,
    stock: { Única: 5 },
    images: { front: cap("toros-1-blanca") },
    color: "#c8202f",
    badge: "Nuevo",
  },
  {
    category: "gorra",
    slug: "mclaren-estampado-floral",
    name: "McLaren Estampado Floral",
    team: "McLaren",
    league: "Fórmula 1",
    season: "2025",
    type: "gran-premio",
    price: 1150,
    stock: { Única: 3 },
    images: { front: cap("papaya-edicion-mexico") },
    color: "#f06aa0",
    badge: "Nuevo",
  },
  {
    category: "gorra",
    slug: "red-bull-verstappen-1-trucker",
    name: "Red Bull Verstappen #1 Trucker",
    team: "Red Bull Racing",
    league: "Fórmula 1",
    season: "2025",
    type: "piloto",
    price: 990,
    stock: { Única: 7 },
    images: { front: cap("toros-1-trucker-marino") },
    color: "#2a3f6e",
  },
  {
    category: "gorra",
    slug: "mclaren-norris-4-las-vegas",
    name: "McLaren Norris #4 Las Vegas",
    team: "McLaren",
    league: "Fórmula 1",
    season: "2025",
    type: "gran-premio",
    price: 1150,
    stock: { Única: 2 },
    images: { front: cap("papaya-4-las-vegas") },
    color: "#f08a24",
    badge: "Últimas unidades",
  },
  {
    category: "gorra",
    slug: "mclaren-piastri-81-japon",
    name: "McLaren Piastri #81 Japón",
    team: "McLaren",
    league: "Fórmula 1",
    season: "2025",
    type: "gran-premio",
    price: 1150,
    stock: { Única: 4 },
    images: { front: cap("papaya-81-japon") },
    color: "#e0393e",
  },
  {
    category: "gorra",
    slug: "mclaren-edicion-miami",
    name: "McLaren Edición Miami",
    team: "McLaren",
    league: "Fórmula 1",
    season: "2025",
    type: "gran-premio",
    price: 1150,
    stock: { Única: 4 },
    images: { front: cap("papaya-edicion-miami") },
    color: "#e0207a",
  },
  {
    category: "gorra",
    slug: "mclaren-equipo-papaya",
    name: "McLaren Equipo Papaya",
    team: "McLaren",
    league: "Fórmula 1",
    season: "2025",
    type: "equipo",
    price: 950,
    stock: { Única: 10 },
    images: { front: cap("papaya-equipo") },
    color: "#ff8000",
    badge: "Más vendido",
  },
  {
    category: "gorra",
    slug: "ferrari-leclerc-16-miami",
    name: "Ferrari Leclerc #16 Miami",
    team: "Ferrari",
    league: "Fórmula 1",
    season: "2025",
    type: "gran-premio",
    price: 1150,
    stock: { Única: 3 },
    images: { front: cap("cavallino-16-rayas") },
    color: "#7cbfe8",
    badge: "Nuevo",
  },
  {
    category: "gorra",
    slug: "red-bull-perez-11-miami",
    name: "Red Bull Pérez #11 Miami",
    team: "Red Bull Racing",
    league: "Fórmula 1",
    season: "2025",
    type: "gran-premio",
    price: 1150,
    stock: { Única: 0 },
    images: { front: cap("toros-11-palmeras") },
    color: "#e0207a",
  },
  {
    category: "gorra",
    slug: "mercedes-amg-edicion-mexico",
    name: "Mercedes-AMG Edición México",
    team: "Mercedes-AMG",
    league: "Fórmula 1",
    season: "2025",
    type: "gran-premio",
    price: 1150,
    stock: { Única: 5 },
    images: { front: cap("flechas-edicion-mexico") },
    color: "#33b5e5",
  },
  {
    category: "gorra",
    slug: "mclaren-edicion-australia",
    name: "McLaren Edición Australia",
    team: "McLaren",
    league: "Fórmula 1",
    season: "2025",
    type: "gran-premio",
    price: 1150,
    stock: { Única: 4 },
    images: { front: cap("papaya-edicion-australia") },
    color: "#f5d000",
  },
];

export const jerseys = products.filter((p) => p.category === "camisa");
export const caps = products.filter((p) => p.category === "gorra");

export function getProduct(slug: string) {
  return products.find((p) => p.slug === slug);
}

export function totalStock(product: Product) {
  return Object.values(product.stock).reduce((a, b) => a + b, 0);
}

/** Tallas que maneja el producto, en orden (las agotadas incluidas). */
export function sizesOf(product: Product): Size[] {
  return SIZES.filter((s) => s in product.stock);
}

export const stockOf = (product: Product, size: Size) => product.stock[size] ?? 0;

/** "Talla M" o "Talla única". */
export const sizeLabel = (size: Size) => (size === "Única" ? "Talla única" : `Talla ${size}`);
