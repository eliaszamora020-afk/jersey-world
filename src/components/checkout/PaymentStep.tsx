"use client";

import type { Customer } from "@/lib/order";
import { PAYMENT_METHODS, type PaymentMethodId } from "@/lib/payments";
import { BankDetails } from "./BankDetails";

type Props = {
  customer: Customer;
  total: number;
  payment: PaymentMethodId;
  onPayment: (id: PaymentMethodId) => void;
  onEdit: () => void;
  onConfirm: () => void;
};

/** Paso 2: revisar datos, elegir cómo pagar y confirmar. */
export function PaymentStep({ customer, total, payment, onPayment, onEdit, onConfirm }: Props) {
  return (
    <div>
      <section aria-labelledby="entrega-titulo" className="border border-line p-4">
        <div className="flex items-start justify-between gap-4">
          <h3 id="entrega-titulo" className="font-display text-sm font-extrabold uppercase tracking-[0.18em] text-muted">
            Entrega
          </h3>
          <button type="button" onClick={onEdit} className="text-sm text-gold underline-offset-4 hover:underline">
            Editar
          </button>
        </div>
        <p className="mt-2 font-semibold">
          {customer.name} · {customer.phone}
        </p>
        <p className="text-sm text-chalk/80">
          {customer.address}, {customer.city}, {customer.department}
        </p>
      </section>

      <fieldset className="mt-8">
        <legend className="font-display text-2xl font-black uppercase">¿Cómo quieres pagar?</legend>
        <div className="mt-4 grid gap-3">
          {PAYMENT_METHODS.map((m) => {
            const reason = m.unavailableReason(customer);
            const checked = payment === m.id;
            return (
              <div key={m.id}>
                <label
                  className={`flex gap-3 border p-4 transition-colors ${
                    reason ? "cursor-not-allowed border-line opacity-50" : checked ? "cursor-pointer border-gold bg-gold/5" : "cursor-pointer border-line hover:border-chalk/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="pago"
                    value={m.id}
                    checked={checked}
                    disabled={Boolean(reason)}
                    onChange={() => onPayment(m.id)}
                    className="mt-1 size-[18px] shrink-0 accent-gold"
                  />
                  <span>
                    <span className="block font-semibold">{m.label}</span>
                    <span className="block text-sm text-muted">{reason ?? m.description}</span>
                  </span>
                </label>
                {checked && m.id === "transferencia" && (
                  <div className="mt-2">
                    <BankDetails total={total} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </fieldset>

      <button
        type="button"
        onClick={onConfirm}
        className="mt-8 flex h-14 w-full items-center justify-center gap-2 bg-gold font-display text-lg font-black uppercase tracking-wider text-ink transition-colors hover:bg-chalk"
      >
        Confirmar pedido
      </button>
      <p className="mt-3 text-center text-sm text-muted">Se abrirá WhatsApp con tu pedido listo para enviar.</p>
    </div>
  );
}
