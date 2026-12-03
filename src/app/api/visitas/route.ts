import { db, ENV } from "@/lib/db";

const VISITOR = /^[a-z0-9-]{8,40}$/;

/**
 * Cuenta un visitante por día (lo manda la página una vez al día por teléfono).
 * El día es el de Honduras. El id es aleatorio y vive en el teléfono: no identifica a la persona.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const visitor = typeof body?.visitor === "string" ? body.visitor : "";
  if (!VISITOR.test(visitor)) return new Response(null, { status: 400 });
  await db(
    `INSERT INTO visitas (dia, visitante, entorno)
     VALUES ((now() AT TIME ZONE 'America/Tegucigalpa')::date, $1, $2)
     ON CONFLICT DO NOTHING`,
    [visitor, ENV],
  );
  return new Response(null, { status: 204 });
}
