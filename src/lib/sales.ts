import "server-only";

import { getProduct, isOnSale } from "@/data/products";
import { db, ENV } from "./db";
import { GIFT_CAP } from "./giftCap";
import { giftsGiven } from "./giftCount";

// Números del panel /admin. Todo se cuenta en hora de Honduras y solo del entorno actual
// (producción no mezcla los pedidos de prueba de local o de las vistas previas).

export const PERIODS = [
  { id: "7", label: "7 días", days: 7 },
  { id: "30", label: "30 días", days: 30 },
  { id: "90", label: "90 días", days: 90 },
  { id: "todo", label: "Todo", days: 3650 },
] as const;
export type PeriodId = (typeof PERIODS)[number]["id"];

export type OrderStatus = "pendiente" | "pagado" | "cancelado";
export type SavedLine = {
  slug: string;
  nombre: string;
  talla: string;
  cantidad: number;
  version: string | null;
  personalizacion: string | null;
  precio: number;
  /** Se guardan desde dic. 2026; en pedidos anteriores salen del catálogo con el slug. */
  categoria?: "camisa" | "gorra";
  liquidacion?: boolean;
};
export type SavedPromo = { nombre: string; monto: number };
export type SavedOrder = {
  id: string;
  creado: string;
  estado: OrderStatus;
  entrega: "envio" | "pickup";
  punto_pickup: string | null;
  departamento: string | null;
  ciudad: string | null;
  unidades: number;
  total: number;
  descuento: number;
  lineas: SavedLine[];
  promos: SavedPromo[];
  /** Nombre de la gorra de regalo (promo Gorra gratis), si la llevó. */
  gorra_gratis: string | null;
};

/** Camisa o gorra, y si era de liquidación: lo guardado en el pedido o, si es viejo, lo del catálogo. */
export function lineKind(l: SavedLine) {
  const product = getProduct(l.slug);
  return {
    categoria: l.categoria ?? product?.category ?? "camisa",
    liquidacion: l.liquidacion ?? (product ? isOnSale(product) : false),
  };
}

const TODAY = "(now() AT TIME ZONE 'America/Tegucigalpa')::date";
/** Pedidos desde el inicio del período ($2 = días, incluido hoy). */
const IN_PERIOD = `entorno = $1 AND (creado AT TIME ZONE 'America/Tegucigalpa')::date > ${TODAY} - $2::int`;

export async function salesReport(days: number) {
  const params = [ENV, days];
  const chartDays = Math.min(days, 30);
  const [summary, visits, daily, lines, sizes, places, promos, orders, gifts, giftsTotal] = await Promise.all([
    db<{ pedidos: number; pagados: number; cancelados: number; ingresos: number; camisas: number }>(
      `SELECT count(*)::int AS pedidos,
              count(*) FILTER (WHERE estado = 'pagado')::int AS pagados,
              count(*) FILTER (WHERE estado = 'cancelado')::int AS cancelados,
              coalesce(sum(total) FILTER (WHERE estado = 'pagado'), 0)::int AS ingresos,
              coalesce(sum(unidades) FILTER (WHERE estado = 'pagado'), 0)::int AS camisas
       FROM pedidos WHERE ${IN_PERIOD}`,
      params,
    ),
    db<{ visitantes: number }>(`SELECT count(*)::int AS visitantes FROM visitas WHERE entorno = $1 AND dia > ${TODAY} - $2::int`, params),
    db<{ dia: string; visitantes: number; pedidos: number }>(
      `SELECT to_char(g.d, 'YYYY-MM-DD') AS dia,
              (SELECT count(*) FROM visitas v WHERE v.entorno = $1 AND v.dia = g.d::date)::int AS visitantes,
              (SELECT count(*) FROM pedidos p WHERE p.entorno = $1 AND (p.creado AT TIME ZONE 'America/Tegucigalpa')::date = g.d::date)::int AS pedidos
       FROM generate_series(${TODAY} - ($2::int - 1), ${TODAY}, interval '1 day') AS g(d)
       ORDER BY g.d`,
      [ENV, chartDays],
    ),
    db<SavedLine & { unidades: number }>(
      `SELECT l->>'slug' AS slug, l->>'nombre' AS nombre, l->>'categoria' AS categoria,
              (l->>'liquidacion')::boolean AS liquidacion, sum((l->>'cantidad')::int)::int AS unidades
       FROM pedidos, jsonb_array_elements(lineas) AS l
       WHERE ${IN_PERIOD} AND estado <> 'cancelado'
       GROUP BY 1, 2, 3, 4`,
      params,
    ),
    db<{ talla: string; unidades: number }>(
      `SELECT l->>'talla' AS talla, sum((l->>'cantidad')::int)::int AS unidades
       FROM pedidos, jsonb_array_elements(lineas) AS l
       WHERE ${IN_PERIOD} AND estado <> 'cancelado'
       GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 6`,
      params,
    ),
    db<{ lugar: string; pedidos: number }>(
      `SELECT CASE WHEN entrega = 'pickup' THEN 'Pickup · ' || punto_pickup ELSE coalesce(departamento, 'Sin departamento') END AS lugar,
              count(*)::int AS pedidos
       FROM pedidos WHERE ${IN_PERIOD} AND estado <> 'cancelado'
       GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 6`,
      params,
    ),
    // Una fila por promo; se quita el "(×2)" para juntar la misma promo usada varias veces
    db<{ nombre: string; pedidos: number; monto: number }>(
      `SELECT regexp_replace(p->>'nombre', ' \\(×[0-9]+\\)$', '') AS nombre,
              count(DISTINCT id)::int AS pedidos, sum((p->>'monto')::int)::int AS monto
       FROM pedidos, jsonb_array_elements(promos) AS p
       WHERE ${IN_PERIOD} AND estado <> 'cancelado'
       GROUP BY 1 ORDER BY 2 DESC, 1`,
      params,
    ),
    db<SavedOrder>(
      `SELECT id, creado, estado, entrega, punto_pickup, departamento, ciudad, unidades, total, descuento, lineas, promos, gorra_gratis
       FROM pedidos WHERE ${IN_PERIOD} ORDER BY creado DESC LIMIT 200`,
      params,
    ),
    db<{ n: number }>(`SELECT count(*)::int AS n FROM pedidos WHERE ${IN_PERIOD} AND estado <> 'cancelado' AND gorra_gratis IS NOT NULL`, params),
    giftsGiven(),
  ]);
  if (!summary) return null;

  const s = summary[0];
  const visitantes = visits?.[0]?.visitantes ?? 0;
  return {
    ...s,
    visitantes,
    pendientes: s.pedidos - s.pagados - s.cancelados,
    conversion: visitantes ? s.pedidos / visitantes : null,
    cierre: s.pedidos ? s.pagados / s.pedidos : null,
    ticket: s.pagados ? Math.round(s.ingresos / s.pagados) : null,
    daily: daily ?? [],
    ...rankings(lines ?? [], promos ?? [], gifts?.[0]?.n ?? 0),
    // Gorras gratis desde que empezó la promo (no solo del período): cuántas quedan de las 30
    gorrasGratis: { dadas: giftsTotal, limite: GIFT_CAP.limit },
    sizes: sizes ?? [],
    places: places ?? [],
    orders: (orders ?? []).map((o) => ({ ...o, creado: new Date(o.creado).toISOString() })),
  };
}

/** Camisas y gorras más pedidas por separado, y las promos usadas (la liquidación cuenta como una). */
function rankings(
  lines: (SavedLine & { unidades: number })[],
  promos: { nombre: string; pedidos: number; monto: number }[],
  gifts: number,
) {
  const top = (categoria: "camisa" | "gorra") => {
    const units = new Map<string, number>();
    for (const l of lines) if (lineKind(l).categoria === categoria) units.set(l.nombre, (units.get(l.nombre) ?? 0) + l.unidades);
    return [...units].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5);
  };
  const liquidacion = lines.filter((l) => lineKind(l).liquidacion).reduce((sum, l) => sum + l.unidades, 0);
  return {
    topCamisas: top("camisa"),
    topGorras: top("gorra"),
    promos: [
      ...promos.map((p) => ({ ...p, unidades: 0 })),
      ...(liquidacion ? [{ nombre: "Liquidación L500", pedidos: 0, monto: 0, unidades: liquidacion }] : []),
      ...(gifts ? [{ nombre: "Gorra gratis", pedidos: 0, monto: 0, unidades: gifts }] : []),
    ],
  };
}

export type SalesReport = NonNullable<Awaited<ReturnType<typeof salesReport>>>;
