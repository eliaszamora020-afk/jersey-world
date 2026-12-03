import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

// Acceso al panel /admin: una contraseña (ADMIN_PASSWORD en Vercel) y una cookie firmada con ella.
// Si se cambia la contraseña, todas las sesiones abiertas se cierran solas.

export const ADMIN_COOKIE = "jw-admin";
export const ADMIN_MAX_AGE = 60 * 60 * 24 * 30; // 30 días

const password = () => process.env.ADMIN_PASSWORD ?? "";
export const adminConfigured = () => password().length >= 8;

const sign = () => createHmac("sha256", password()).update("jw-admin-v1").digest("hex");

const same = (a: string, b: string) => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

export const passwordMatches = (attempt: string) => adminConfigured() && same(attempt, password());

/** Valor de la cookie de sesión. */
export const sessionToken = () => sign();

/** true si quien pide tiene la sesión del panel. Revisarlo en cada acción del servidor. */
export async function isAdmin() {
  if (!adminConfigured()) return false;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  return Boolean(token && same(token, sign()));
}
