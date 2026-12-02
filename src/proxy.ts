import { type NextRequest, NextResponse } from "next/server";
import { products } from "@/data/products";

const SLUGS = new Set(products.map((p) => p.slug));

/**
 * Una ficha que no existe responde 404 de verdad. Con Cache Components la página empieza a
 * enviarse (con 200) antes de saber si el producto existe, así que se revisa aquí, antes.
 * Los slugs viejos ya se redirigieron en next.config.ts, que corre antes que el proxy.
 */
export function proxy(request: NextRequest) {
  const slug = decodeURIComponent(request.nextUrl.pathname.split("/")[2] ?? "");
  if (SLUGS.has(slug)) return NextResponse.next();
  // Una ruta que no existe: Next pinta su página 404 con el estado 404
  return NextResponse.rewrite(new URL("/producto-no-encontrado", request.url));
}

export const config = { matcher: "/producto/:slug" };
