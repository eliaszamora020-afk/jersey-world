"use client";

import Image from "next/image";
import Link from "next/link";
import type { ResolvedLine } from "@/lib/cart";
import { formatPrice } from "@/lib/format";
import { maxQty, useCart } from "@/store/cart";

/** Lista editable del carrito: cantidad con − / + y quitar. */
export function CartLines({ lines, onNavigate }: { lines: ResolvedLine[]; onNavigate?: () => void }) {
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);

  return (
    <ul className="divide-y divide-line">
      {lines.map(({ product, size, qty, total }) => {
        const max = maxQty(product.slug, size);
        const label = `${product.name}, talla ${size}`;
        return (
          <li key={`${product.slug}-${size}`} className="flex gap-4 py-4">
            <Link
              href={`/producto/${product.slug}`}
              onClick={onNavigate}
              className="relative aspect-[4/5] w-20 shrink-0 bg-ink-2"
              style={{ backgroundImage: `radial-gradient(70% 55% at 50% 45%, ${product.color}40, transparent 70%)` }}
            >
              <Image src={product.images.front} alt="" fill sizes="80px" className="object-contain p-1.5" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/producto/${product.slug}`}
                    onClick={onNavigate}
                    className="block font-display text-lg font-extrabold uppercase leading-tight hover:text-gold"
                  >
                    {product.name}
                  </Link>
                  <p className="text-sm text-muted">Talla {size}</p>
                </div>
                <p className="shrink-0 font-display text-lg font-extrabold">{formatPrice(total)}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex h-9 items-center border border-line" role="group" aria-label={`Cantidad de ${label}`}>
                  <button
                    type="button"
                    onClick={() => setQty(product.slug, size, qty - 1)}
                    aria-label={qty === 1 ? `Quitar ${label}` : `Una menos de ${label}`}
                    className="grid h-full w-9 place-items-center text-lg hover:text-gold"
                  >
                    −
                  </button>
                  <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQty(product.slug, size, qty + 1)}
                    disabled={qty >= max}
                    aria-label={`Una más de ${label}`}
                    className="grid h-full w-9 place-items-center text-lg hover:text-gold disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(product.slug, size)}
                  className="text-sm text-muted underline-offset-4 hover:text-chalk hover:underline"
                  aria-label={`Quitar ${label}`}
                >
                  Quitar
                </button>
              </div>
              {qty >= max && <p className="mt-1 text-xs text-gold">Máximo disponible en talla {size}</p>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
