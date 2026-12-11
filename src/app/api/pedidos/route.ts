import { db, ENV } from "@/lib/db";
import { isOnSale } from "@/data/products";
import { countOf, resolveLines } from "@/lib/cart";
import { giftsGiven } from "@/lib/giftCount";
import { GIFT_CAP } from "@/lib/giftCap";
import { giftFor } from "@/lib/order";
import { parsePayload } from "@/lib/orderRecord";
import { totalsOf } from "@/lib/pricing";

/** Guarda un pedido enviado por WhatsApp (lo manda la página con sendBeacon al tocar el botón). */
export async function POST(request: Request) {
  const payload = parsePayload(await request.json().catch(() => null));
  if (!payload) return new Response(null, { status: 400 });

  // Precios, descuentos y envío salen del catálogo, no de lo que mandó el navegador
  const lines = resolveLines(payload.lines);
  const totals = totalsOf(lines, payload.delivery);
  const saved = lines.map((l) => ({
    slug: l.product.slug,
    nombre: l.product.name,
    categoria: l.product.category,
    liquidacion: isOnSale(l.product),
    talla: l.size,
    cantidad: l.qty,
    version: l.version ?? null,
    personalizacion: l.custom ? [l.custom.name, l.custom.number].filter(Boolean).join(" ") : null,
    precio: l.unitPrice,
  }));
  // Gorra gratis: solo si el pedido llega al mínimo y todavía quedan de las 30
  const gift = giftFor(
    lines.map((l) => ({ slug: l.product.slug, qty: l.qty, unitPrice: l.unitPrice, version: l.version })),
    payload.gift,
  );
  const gorraGratis = gift && (await giftsGiven()) < GIFT_CAP.limit ? gift.name : null;

  await db(
    `INSERT INTO pedidos (id, entorno, entrega, punto_pickup, departamento, ciudad, unidades, subtotal, descuento, envio, total, lineas, promos, gorra_gratis)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb, $13::jsonb, $14)
     ON CONFLICT (id) DO NOTHING`,
    [
      payload.id,
      ENV,
      payload.delivery.mode,
      payload.delivery.mode === "pickup" ? payload.delivery.point : null,
      payload.department ?? null,
      payload.city ?? null,
      countOf(payload.lines),
      totals.subtotal,
      totals.discounts.reduce((sum, d) => sum + d.amount, 0),
      totals.shipping,
      totals.total,
      JSON.stringify(saved),
      // Qué promos se aplicaron y cuánto descontó cada una (p. ej. "3 más 1 gratis")
      JSON.stringify(totals.discounts.map((d) => ({ nombre: d.label, monto: d.amount }))),
      gorraGratis,
    ],
  );
  return new Response(null, { status: 204 });
}
