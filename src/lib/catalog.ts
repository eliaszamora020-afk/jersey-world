import { CATEGORY_LABEL, isOnSale, type Product, SIZES, TYPE_LABEL } from "@/data/products";
import { formatPrice } from "./format";

// Filtros del catálogo. Viven en la URL (?equipo=merengue&talla=M) para poder
// compartir una búsqueda por WhatsApp y que el servidor la pinte ya filtrada.

export type Group = "oferta" | "categoria" | "equipo" | "liga" | "temporada" | "tipo" | "talla";
export type Sort = "destacados" | "precio-asc" | "precio-desc" | "nuevos";

export type Filters = Record<Group, string[]> & { precio: string | null; orden: Sort };

export const GROUPS: { id: Group; label: string }[] = [
  { id: "oferta", label: "Ofertas" },
  { id: "categoria", label: "Producto" },
  { id: "equipo", label: "Equipo" },
  { id: "liga", label: "Liga" },
  { id: "temporada", label: "Temporada" },
  { id: "tipo", label: "Tipo" },
  { id: "talla", label: "Talla disponible" },
];

export const SORTS: { id: Sort; label: string }[] = [
  { id: "destacados", label: "Destacados" },
  { id: "nuevos", label: "Nuevos primero" },
  { id: "precio-asc", label: "Precio: menor a mayor" },
  { id: "precio-desc", label: "Precio: mayor a menor" },
];

export const PRICE_RANGES = [
  { id: "hasta-600", label: `Hasta ${formatPrice(600)}`, min: 0, max: 600 },
  { id: "600-1200", label: `${formatPrice(600)} – ${formatPrice(1200)}`, min: 600, max: 1200 },
  { id: "mas-1200", label: `${formatPrice(1200)} o más`, min: 1200, max: Infinity },
] as const;

export const EMPTY_FILTERS: Filters = {
  oferta: [],
  categoria: [],
  equipo: [],
  liga: [],
  temporada: [],
  tipo: [],
  talla: [],
  precio: null,
  orden: "destacados",
};

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

type Offer = "promo" | "personalizable" | "liquidacion";

const OFFER_LABEL: Record<Offer, string> = {
  promo: "Promo 2 y 3 más 1",
  personalizable: "Personalizables",
  liquidacion: "Liquidación · L500",
};

/** Ofertas en las que entra un producto: las promos son de camisas nuevas (las que tienen versión). */
function offersOf(p: Product): Offer[] {
  if (isOnSale(p)) return ["liquidacion"];
  if (!p.versions) return [];
  return p.personalizable === false ? ["promo"] : ["promo", "personalizable"];
}

/** Valores de cada grupo que tiene un producto (la talla solo cuenta si hay stock). */
function valuesOf(p: Product, group: Group): string[] {
  switch (group) {
    case "oferta":
      return offersOf(p);
    case "categoria":
      return [p.category];
    case "equipo":
      return [slug(p.team)];
    case "liga":
      return [slug(p.league)];
    case "temporada":
      return [slug(p.season)];
    case "tipo":
      return [p.type];
    case "talla":
      return SIZES.filter((s) => (p.stock[s] ?? 0) > 0);
  }
}

function labelOf(p: Product, group: Group, value: string) {
  if (group === "oferta") return OFFER_LABEL[value as Offer];
  if (group === "categoria") return capitalize(CATEGORY_LABEL[p.category].many);
  if (group === "equipo") return p.team;
  if (group === "liga") return p.league;
  if (group === "temporada") return p.season;
  if (group === "tipo") return TYPE_LABEL[p.type];
  return value;
}

const capitalize = (t: string) => t[0].toUpperCase() + t.slice(1);

/** "3 gorras", "1 camisa" o "5 productos" según el filtro de categoría. */
export function countLabel(n: number, filters: Filters) {
  const only = filters.categoria.length === 1 ? CATEGORY_LABEL[filters.categoria[0] as Product["category"]] : null;
  const [one, many] = only ? [only.one, only.many] : ["producto", "productos"];
  return `${n} ${n === 1 ? one : many}`;
}

export type Option = { value: string; label: string };

/** Opciones de cada grupo según los productos que existen, en orden estable. */
export function buildOptions(products: Product[]): Record<Group, Option[]> {
  const out = {} as Record<Group, Option[]>;
  for (const { id } of GROUPS) {
    const seen = new Map<string, string>();
    for (const p of products) for (const v of valuesOf(p, id)) if (!seen.has(v)) seen.set(v, labelOf(p, id, v));
    out[id] = [...seen].map(([value, label]) => ({ value, label }));
  }
  out.talla.sort((a, b) => SIZES.indexOf(a.value as never) - SIZES.indexOf(b.value as never));
  return out;
}

type RawParams = Record<string, string | string[] | undefined>;

export function parseFilters(params: RawParams, options: Record<Group, Option[]>): Filters {
  const first = (key: string) => {
    const v = params[key];
    return Array.isArray(v) ? v[0] : v;
  };
  const filters: Filters = { ...EMPTY_FILTERS };
  for (const { id } of GROUPS) {
    const valid = new Set(options[id].map((o) => o.value));
    filters[id] = (first(id) ?? "").split(",").filter((v) => valid.has(v));
  }
  const precio = first("precio");
  filters.precio = PRICE_RANGES.some((r) => r.id === precio) ? precio! : null;
  const orden = first("orden");
  filters.orden = SORTS.find((s) => s.id === orden)?.id ?? "destacados";
  return filters;
}

export function toQuery(filters: Filters) {
  const q = new URLSearchParams();
  for (const { id } of GROUPS) if (filters[id].length) q.set(id, filters[id].join(","));
  if (filters.precio) q.set("precio", filters.precio);
  if (filters.orden !== "destacados") q.set("orden", filters.orden);
  // Las comas se leen mejor sin codificar en un link compartido
  return q.toString().replaceAll("%2C", ",");
}

function matches(p: Product, filters: Filters, skip?: Group | "precio") {
  for (const { id } of GROUPS) {
    if (id === skip || !filters[id].length) continue;
    const values = valuesOf(p, id);
    if (!filters[id].some((v) => values.includes(v))) return false;
  }
  if (filters.precio && skip !== "precio") {
    const range = PRICE_RANGES.find((r) => r.id === filters.precio)!;
    if (p.price < range.min || p.price >= range.max) return false;
  }
  return true;
}

export function applyFilters(products: Product[], filters: Filters) {
  const list = products.filter((p) => matches(p, filters));
  const byOrder = (p: Product) => products.indexOf(p);
  switch (filters.orden) {
    case "precio-asc":
      return list.sort((a, b) => a.price - b.price || byOrder(a) - byOrder(b));
    case "precio-desc":
      return list.sort((a, b) => b.price - a.price || byOrder(a) - byOrder(b));
    case "nuevos":
      return list.sort((a, b) => Number(b.badge === "Nuevo") - Number(a.badge === "Nuevo") || byOrder(a) - byOrder(b));
    default:
      return list;
  }
}

/**
 * Cuántos productos quedarían al marcar cada opción, respetando los demás filtros.
 * Así una opción que daría 0 resultados se muestra deshabilitada.
 */
export function facetCounts(products: Product[], filters: Filters) {
  const counts = {} as Record<Group | "precio", Record<string, number>>;
  for (const { id } of GROUPS) {
    counts[id] = {};
    for (const p of products) {
      if (!matches(p, filters, id)) continue;
      for (const v of valuesOf(p, id)) counts[id][v] = (counts[id][v] ?? 0) + 1;
    }
  }
  counts.precio = {};
  for (const p of products) {
    if (!matches(p, filters, "precio")) continue;
    const range = PRICE_RANGES.find((r) => p.price >= r.min && p.price < r.max);
    if (range) counts.precio[range.id] = (counts.precio[range.id] ?? 0) + 1;
  }
  return counts;
}

export function activeCount(filters: Filters) {
  return GROUPS.reduce((n, g) => n + filters[g.id].length, 0) + (filters.precio ? 1 : 0);
}
