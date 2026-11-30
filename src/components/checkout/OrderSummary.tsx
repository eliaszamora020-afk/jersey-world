import Image from "next/image";
import { getProduct, type Size, sizeLabel, sizeNote } from "@/data/products";
import { type Customization, customLabel } from "@/lib/customization";
import { formatPrice } from "@/lib/format";

type Item = { slug: string; name: string; size: Size; qty: number; price: number; custom?: Customization };

type Props = {
  items: Item[];
  subtotal: number;
  /** null mientras no se sabe el departamento. */
  shipping: number | null;
};

/** Resumen de solo lectura: camisas, subtotal, envío y total. */
export function OrderSummary({ items, subtotal, shipping }: Props) {
  return (
    <div>
      <ul className="divide-y divide-line">
        {items.map((item) => {
          const product = getProduct(item.slug);
          return (
            <li key={`${item.slug}-${item.size}-${item.custom ? customLabel(item.custom) : ""}`} className="flex items-center gap-3 py-3">
              <div className="relative aspect-[4/5] w-14 shrink-0 bg-ink">
                {product && <Image src={product.images.front} alt="" fill sizes="56px" className="object-contain p-1" />}
                <span className="absolute -right-2 -top-2 grid size-5 place-items-center rounded-full bg-chalk text-xs font-semibold text-ink">
                  {item.qty}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-extrabold uppercase leading-tight">{item.name}</p>
                <p className="text-sm text-muted">
                  {sizeLabel(item.size)}
                  {sizeNote(product, item.size) && ` · ${sizeNote(product, item.size)}`}
                  {item.custom && <span className="text-gold"> · {customLabel(item.custom)}</span>}
                </p>
              </div>
              <p className="shrink-0 text-sm tabular-nums">{formatPrice(item.price * item.qty)}</p>
            </li>
          );
        })}
      </ul>
      <dl className="mt-3 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Envío</dt>
          <dd className="tabular-nums">{shipping === null ? "Se coordina por WhatsApp" : shipping === 0 ? "Gratis" : formatPrice(shipping)}</dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-3">
          <dt className="font-display text-lg font-extrabold uppercase">{shipping === null ? "Total productos" : "Total"}</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">{formatPrice(subtotal + (shipping ?? 0))}</dd>
        </div>
      </dl>
    </div>
  );
}
