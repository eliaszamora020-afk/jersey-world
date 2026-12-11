import "server-only";

// Base de datos de pedidos y visitas (Postgres).
// - Producción: Neon por HTTP, con DATABASE_URL (la crea la integración de Neon en Vercel).
// - Local y pruebas: PGlite, un Postgres que corre dentro de Node (sin instalar nada).
//   LOCAL_DB=memory lo deja en memoria (pruebas); si no, guarda en node_modules/.cache/jw-db
//   (fuera de lo que vigila `next dev`: dentro del proyecto, cada escritura recargaba la página).
// Sin DATABASE_URL en producción no se guarda nada y la tienda sigue funcionando igual.

type Row = Record<string, unknown>;
type Query = (text: string, params?: unknown[]) => Promise<Row[]>;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS pedidos (
    id            text PRIMARY KEY,
    creado        timestamptz NOT NULL DEFAULT now(),
    entorno       text NOT NULL,
    estado        text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'pagado', 'cancelado')),
    entrega       text NOT NULL,
    punto_pickup  text,
    departamento  text,
    ciudad        text,
    unidades      int NOT NULL,
    subtotal      int NOT NULL,
    descuento     int NOT NULL,
    envio         int NOT NULL,
    total         int NOT NULL,
    lineas        jsonb NOT NULL
  );
  ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS promos jsonb NOT NULL DEFAULT '[]'::jsonb;
  ALTER TABLE pedidos ADD COLUMN IF NOT EXISTS gorra_gratis text;
  CREATE INDEX IF NOT EXISTS pedidos_entorno_creado ON pedidos (entorno, creado DESC);
  CREATE TABLE IF NOT EXISTS visitas (
    dia        date NOT NULL,
    visitante  text NOT NULL,
    entorno    text NOT NULL,
    PRIMARY KEY (entorno, dia, visitante)
  );
`;

/** production, preview o development: cada entorno ve solo sus datos (las pruebas no ensucian las ventas). */
export const ENV = process.env.VERCEL_ENV ?? (process.env.NODE_ENV === "production" ? "production" : "development");

const globalDb = globalThis as unknown as { jwDb?: Promise<Query | null> };

async function connect(): Promise<Query | null> {
  let query: Query;
  if (process.env.DATABASE_URL) {
    const { neon } = await import("@neondatabase/serverless");
    const sql = neon(process.env.DATABASE_URL);
    query = (text, params) => sql.query(text, params) as Promise<Row[]>;
  } else if (process.env.LOCAL_DB || process.env.NODE_ENV !== "production") {
    const { PGlite } = await import("@electric-sql/pglite");
    const db = new PGlite(process.env.LOCAL_DB === "memory" ? undefined : (process.env.LOCAL_DB ?? "node_modules/.cache/jw-db"));
    query = async (text, params) => (await db.query<Row>(text, params)).rows;
  } else {
    console.warn("[db] Sin DATABASE_URL: los pedidos y visitas no se guardan.");
    return null;
  }
  // Las tablas se crean solas la primera vez (CREATE … IF NOT EXISTS)
  for (const statement of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) await query(statement);
  return query;
}

/** La conexión se abre una vez por proceso (en desarrollo sobrevive a las recargas). */
export function getDb() {
  globalDb.jwDb ??= connect().catch((error) => {
    globalDb.jwDb = undefined;
    throw error;
  });
  return globalDb.jwDb;
}

/** Ejecuta una consulta; null si no hay base de datos configurada. */
export async function db<T extends Row = Row>(text: string, params?: unknown[]): Promise<T[] | null> {
  const query = await getDb();
  return query ? ((await query(text, params)) as T[]) : null;
}
