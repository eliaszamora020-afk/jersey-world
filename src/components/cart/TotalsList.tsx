import { type Delivery, deliveryLabel } from "@/config/shipping";
import { formatPrice } from "@/lib/format";
import type { Totals } from "@/lib/pricing";

/** Subtotal, promos, entrega y (si `showTotal`) total. */
export function TotalsList({
  totals,
  delivery,
  showTotal = true,
  gift,
}: {
  totals: Totals;
  delivery: Delivery;
  showTotal?: boolean;
  /** Nombre de la gorra de regalo, si va en el pedido. */
  gift?: string;
}) {
  return (
    <dl className="space-y-2 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted">Subtotal</dt>
        <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
      </div>
      {totals.discounts.map((d) => (
        <div key={d.label} className="flex justify-between text-gold">
          <dt>{d.label}</dt>
          <dd className="tabular-nums">−{formatPrice(d.amount)}</dd>
        </div>
      ))}
      {gift && (
        <div className="flex justify-between gap-4 text-gold">
          <dt className="min-w-0">Gorra gratis · {gift}</dt>
          <dd>Gratis</dd>
        </div>
      )}
      <div className="flex justify-between gap-4">
        <dt className="text-muted">{deliveryLabel(delivery)}</dt>
        <dd className="tabular-nums">{totals.shipping ? formatPrice(totals.shipping) : "Gratis"}</dd>
      </div>
      {showTotal && (
        <div className="flex items-baseline justify-between border-t border-line pt-3">
          <dt className="font-display text-lg font-extrabold uppercase">Total</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">{formatPrice(totals.total)}</dd>
        </div>
      )}
    </dl>
  );
}
