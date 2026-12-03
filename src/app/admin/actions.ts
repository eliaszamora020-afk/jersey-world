"use server";

import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, isAdmin, passwordMatches, sessionToken } from "@/lib/adminAuth";
import { db, ENV } from "@/lib/db";

const cookieOptions = {
  httpOnly: true,
  // Solo con https (Vercel): Safari no guarda cookies Secure en http://localhost
  secure: Boolean(process.env.VERCEL),
  sameSite: "lax" as const,
  path: "/admin",
};

export async function login(_: string | null, formData: FormData): Promise<string | null> {
  if (!passwordMatches(String(formData.get("password") ?? ""))) {
    // Un segundo de espera por intento fallido: adivinar la contraseña se vuelve lentísimo
    await new Promise((r) => setTimeout(r, 1000));
    return "Contraseña incorrecta.";
  }
  (await cookies()).set(ADMIN_COOKIE, sessionToken(), { ...cookieOptions, maxAge: ADMIN_MAX_AGE });
  refresh();
  return null;
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: cookieOptions.path });
  refresh();
}

const STATUSES = ["pendiente", "pagado", "cancelado"] as const;

/** Marca un pedido como pagado, cancelado o de vuelta a pendiente. */
export async function setStatus(formData: FormData) {
  if (!(await isAdmin())) throw new Error("No autorizado");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("estado") ?? "");
  if (!/^JW-[2-9A-HJ-NP-Z]{4}$/.test(id) || !STATUSES.includes(status as never)) throw new Error("Datos inválidos");
  await db("UPDATE pedidos SET estado = $1 WHERE id = $2 AND entorno = $3", [status, id, ENV]);
  refresh();
}
