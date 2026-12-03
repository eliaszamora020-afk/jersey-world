import "server-only";

import { db, ENV } from "./db";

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
export type SavedLine = { nombre: string; talla: string; cantidad: number; version: string | null; personalizacion: string | null; precio: number };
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
  lineas: SavedLine[];
};

const TODAY = "(now() AT TIME ZONE 'America/Tegucigalpa')::date";
/** Pedidos desde el inicio del período ($2 = días, incluido hoy). */
const IN_PERIOD = `entorno = $1 AND (creado AT TIME ZONE 'America/Tegucigalpa')::date > ${TODAY} - $2::int`;

export async function salesReport(days: number) {
  const params = [ENV, days];
  const chartDays = Math.min(days, 30);
  const [summary, visits, daily, products, sizes, places, orders] = await Promise.all([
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
    db<{ nombre: string; unidades: number }>(
      `SELECT l->>'nombre' AS nombre, sum((l->>'cantidad')::int)::int AS unidades
       FROM pedidos, jsonb_array_elements(lineas) AS l
       WHERE ${IN_PERIOD} AND estado <> 'cancelado'
       GROUP BY 1 ORDER BY 2 DESC, 1 LIMIT 5`,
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
    db<SavedOrder>(
      `SELECT id, creado, estado, entrega, punto_pickup, departamento, ciudad, unidades, total, lineas
       FROM pedidos WHERE ${IN_PERIOD} ORDER BY creado DESC LIMIT 200`,
      params,
    ),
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
    products: products ?? [],
    sizes: sizes ?? [],
    places: places ?? [],
    orders: (orders ?? []).map((o) => ({ ...o, creado: new Date(o.creado).toISOString() })),
  };
}

export type SalesReport = NonNullable<Awaited<ReturnType<typeof salesReport>>>;
