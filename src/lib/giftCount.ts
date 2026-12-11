import "server-only";

import { db, ENV } from "./db";

/** Gorras gratis ya pedidas en este entorno (los pedidos cancelados no cuentan). */
export async function giftsGiven() {
  const rows = await db<{ n: number }>(
    "SELECT count(*)::int AS n FROM pedidos WHERE entorno = $1 AND gorra_gratis IS NOT NULL AND estado <> 'cancelado'",
    [ENV],
  );
  return rows?.[0]?.n ?? 0;
}
