import Image from "next/image";
import { TotalsList } from "@/components/cart/TotalsList";
import type { Delivery } from "@/config/shipping";
import { getProduct } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { lineKey } from "@/lib/cart";
import { lineDetail, type OrderLine } from "@/lib/order";
import type { Totals } from "@/lib/pricing";

/** Resumen de solo lectura: camisas, promos, entrega y total. */
export function OrderSummary({
  lines,
  totals,
  delivery,
  gift,
}: {
  lines: OrderLine[];
  totals: Totals;
  delivery: Delivery;
  gift?: { slug: string; name: string };
}) {
  const giftCap = gift && getProduct(gift.slug);
  return (
    <div>
      <ul className="divide-y divide-line">
        {lines.map((item) => {
          const product = getProduct(item.slug);
          return (
            <li key={lineKey(item)} className="flex items-center gap-3 py-3">
              <div className="relative aspect-[4/5] w-14 shrink-0 bg-ink">
                {product && <Image src={product.images.front} alt="" fill sizes="56px" className="object-contain p-1" />}
                <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-chalk text-xs font-semibold text-ink">
                  {item.qty}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-extrabold uppercase leading-tight">{item.name}</p>
                <p className="text-sm text-muted">{lineDetail(item)}</p>
              </div>
              <p className="shrink-0 text-sm tabular-nums">{formatPrice(item.unitPrice * item.qty)}</p>
            </li>
          );
        })}
        {gift && (
          <li className="flex items-center gap-3 py-3">
            <div className="relative aspect-[4/5] w-14 shrink-0 bg-ink">
              {giftCap && <Image src={giftCap.images.front} alt="" fill sizes="56px" className="object-contain p-1" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-base font-extrabold uppercase leading-tight">{gift.name}</p>
              <p className="text-sm text-gold">Gorra gratis · Talla única</p>
            </div>
            <p className="shrink-0 text-sm text-gold">Gratis</p>
          </li>
        )}
      </ul>
      <div className="mt-3 border-t border-line pt-4">
        <TotalsList totals={totals} delivery={delivery} gift={gift?.name} />
      </div>
    </div>
  );
}
