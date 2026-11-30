"use client";

import Link from "next/link";
import { getPaymentMethod } from "@/lib/payments";
import { useCheckout } from "@/store/checkout";
import { useCheckoutReady } from "@/store/hydration";
import { BankDetails } from "./BankDetails";
import { OrderSummary } from "./OrderSummary";

/** Pantalla final: el pedido queda confirmado cuando llega el mensaje de WhatsApp. */
export function OrderConfirmation() {
  const ready = useCheckoutReady();
  const order = useCheckout((s) => s.lastOrder);

  if (!ready) return <div className="min-h-[60dvh]" aria-busy />;

  if (!order) {
    return (
      <div className="flex min-h-[50dvh] flex-col items-start justify-center gap-6">
        <p className="text-lg text-muted">No encontramos un pedido reciente.</p>
        <Link href="/catalogo" className="flex h-12 items-center bg-gold px-8 font-display text-base font-black uppercase tracking-wider text-ink">
          Ver catálogo
        </Link>
      </div>
    );
  }

  const method = getPaymentMethod(order.payment);
  const { redirectUrl } = method.complete(order);

  return (
    <div>
      <p className="font-display text-sm font-extrabold uppercase tracking-[0.25em] text-gold">Pedido {order.id}</p>
      <h1 className="mt-2 font-display text-[clamp(3rem,11vw,5.5rem)] font-black uppercase leading-[0.85]">¡Ya casi es tuya!</h1>
      <p className="mt-4 max-w-lg text-lg text-chalk/85">
        Tu pedido se confirma cuando nos llegue el mensaje de WhatsApp. Si no se abrió solo, tócalo aquí:
      </p>

      <a
        href={redirectUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex h-14 items-center justify-center gap-2 bg-whatsapp font-display text-lg font-black uppercase tracking-wider text-ink transition-opacity hover:opacity-90 sm:w-fit sm:px-10"
      >
        Enviar pedido por WhatsApp
      </a>

      {order.payment === "transferencia" && (
        <section aria-labelledby="pago-titulo" className="mt-10">
          <h2 id="pago-titulo" className="mb-3 font-display text-2xl font-black uppercase">Datos para tu transferencia</h2>
          <BankDetails total={order.total} />
        </section>
      )}

      <section aria-labelledby="resumen-titulo" className="mt-10 border border-line bg-ink-2 p-6">
        <h2 id="resumen-titulo" className="font-display text-2xl font-black uppercase">Resumen</h2>
        <OrderSummary items={order.lines} subtotal={order.subtotal} shipping={order.customer.department ? order.shipping : null} />
        <dl className="mt-6 grid gap-1 border-t border-line pt-4 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-6">
          <dt className="text-muted">Pago</dt>
          <dd>{method.label}</dd>
          <dt className="text-muted">Entrega</dt>
          <dd>
            {order.customer.department
              ? `${order.customer.name} · ${order.customer.address}, ${order.customer.city}, ${order.customer.department}`
              : "Se coordina por WhatsApp"}
          </dd>
        </dl>
      </section>

      <Link href="/catalogo" className="mt-8 inline-block text-chalk/80 underline-offset-4 hover:text-gold hover:underline">
        Seguir comprando
      </Link>
    </div>
  );
}
