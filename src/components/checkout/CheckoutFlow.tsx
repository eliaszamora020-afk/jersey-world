"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { shippingCost } from "@/config/shipping";
import { resolveLines, subtotalOf } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { buildOrder, type Customer } from "@/lib/order";
import { getPaymentMethod, type PaymentMethodId } from "@/lib/payments";
import { useCart } from "@/store/cart";
import { useCheckout } from "@/store/checkout";
import { useCartReady, useCheckoutReady } from "@/store/hydration";
import { CustomerForm } from "./CustomerForm";
import { OrderSummary } from "./OrderSummary";
import { PaymentStep } from "./PaymentStep";

const STEPS = ["Datos y entrega", "Pago"];

export function CheckoutFlow() {
  const router = useRouter();
  const cartReady = useCartReady();
  const checkoutReady = useCheckoutReady();
  const rawLines = useCart((s) => s.lines);
  const clearCart = useCart((s) => s.clear);
  const savedCustomer = useCheckout((s) => s.customer);
  const setCustomer = useCheckout((s) => s.setCustomer);
  const setLastOrder = useCheckout((s) => s.setLastOrder);

  const [step, setStep] = useState(0);
  const [payment, setPayment] = useState<PaymentMethodId>("whatsapp");
  const [placed, setPlaced] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const lines = useMemo(() => resolveLines(rawLines), [rawLines]);

  // `placed`: el carrito ya se vació y vamos camino a la confirmación (sin mostrar "carrito vacío")
  if (!cartReady || !checkoutReady || placed) return <div className="min-h-[60dvh]" aria-busy />;

  if (!lines.length) {
    return (
      <div className="flex min-h-[50dvh] flex-col items-start justify-center gap-6">
        <p className="text-lg text-muted">Tu carrito está vacío.</p>
        <Link href="/catalogo" className="flex h-12 items-center bg-gold px-8 font-display text-base font-black uppercase tracking-wider text-ink">
          Ver catálogo
        </Link>
      </div>
    );
  }

  const subtotal = subtotalOf(lines);
  const shipping = step === 1 ? shippingCost(subtotal, savedCustomer.department) : null;
  const total = subtotal + (shipping ?? 0);
  const goTo = (next: number) => {
    setStep(next);
    top.current?.scrollIntoView({ behavior: "smooth" });
  };

  const saveCustomer = (customer: Customer) => {
    setCustomer(customer);
    // Si el método elegido ya no aplica (p. ej. contra entrega fuera de Tegus/SPS), vuelve a WhatsApp
    if (getPaymentMethod(payment).unavailableReason(customer)) setPayment("whatsapp");
    goTo(1);
  };

  const confirm = () => {
    const order = buildOrder(lines, savedCustomer, payment);
    const { redirectUrl } = getPaymentMethod(payment).complete(order);
    setLastOrder(order);
    setPlaced(true);
    window.open(redirectUrl, "_blank", "noopener"); // dentro del clic, para que no lo bloquee el navegador
    clearCart();
    router.push("/checkout/confirmado");
  };

  return (
    <div ref={top} className="grid scroll-mt-24 gap-8 md:grid-cols-[1fr_400px] md:gap-14">
      <div>
        <ol className="mb-8 flex gap-6" aria-label="Pasos">
          {STEPS.map((label, i) => (
            <li key={label} aria-current={i === step ? "step" : undefined} className="flex items-center gap-2 text-sm">
              <span
                className={`grid size-7 place-items-center rounded-full font-display font-black ${
                  i <= step ? "bg-gold text-ink" : "border border-line text-muted"
                }`}
              >
                {i + 1}
              </span>
              <span className={i === step ? "font-semibold" : "text-muted"}>{label}</span>
            </li>
          ))}
        </ol>

        {/* Resumen plegable en celular, arriba del formulario */}
        <details className="mb-8 border border-line bg-ink-2 md:hidden">
          <summary className="flex h-14 cursor-pointer list-none items-center justify-between px-4 [&::-webkit-details-marker]:hidden">
            <span className="text-sm">Ver resumen ({lines.length === 1 ? "1 producto" : `${lines.length} productos`})</span>
            <span className="font-display text-xl font-extrabold">{formatPrice(total)}</span>
          </summary>
          <div className="px-4 pb-4">
            <OrderSummary items={orderItems(lines)} subtotal={subtotal} shipping={shipping} />
          </div>
        </details>

        {step === 0 ? (
          <CustomerForm initial={savedCustomer} onSubmit={saveCustomer} />
        ) : (
          <PaymentStep
            customer={savedCustomer}
            total={total}
            payment={payment}
            onPayment={setPayment}
            onEdit={() => goTo(0)}
            onConfirm={confirm}
          />
        )}
      </div>

      <aside aria-label="Resumen del pedido" className="hidden h-fit border border-line bg-ink-2 p-6 md:sticky md:top-28 md:block">
        <h2 className="font-display text-2xl font-black uppercase">Tu pedido</h2>
        <div className="mt-2">
          <OrderSummary items={orderItems(lines)} subtotal={subtotal} shipping={shipping} />
        </div>
      </aside>
    </div>
  );
}

const orderItems = (lines: ReturnType<typeof resolveLines>) =>
  lines.map((l) => ({ slug: l.product.slug, name: l.product.name, size: l.size, qty: l.qty, price: l.unitPrice, custom: l.custom }));
