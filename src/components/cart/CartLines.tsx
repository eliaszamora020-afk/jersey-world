"use client";

import Image from "next/image";
import Link from "next/link";
import { sizeLabel, sizeNote, VERSIONS } from "@/data/products";
import { lineKey, type ResolvedLine } from "@/lib/cart";
import { CUSTOM_PRICE, customLabel } from "@/lib/customization";
import { formatPrice } from "@/lib/format";
import { lineMax, useCart } from "@/store/cart";

/** Lista editable del carrito: cantidad con − / + y quitar. */
export function CartLines({ lines, onNavigate }: { lines: ResolvedLine[]; onNavigate?: () => void }) {
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const rawLines = useCart((s) => s.lines);

  return (
    <ul className="divide-y divide-line">
      {lines.map(({ product, size, qty, version, custom, total }) => {
        const id = { slug: product.slug, size, version, custom };
        const max = lineMax(rawLines, id);
        const label = `${product.name}${version ? ` ${VERSIONS[version].label}` : ""}, ${sizeLabel(size).toLowerCase()}${custom ? `, con ${customLabel(custom)}` : ""}`;
        return (
          <li key={lineKey({ product, size, version, custom })} className="flex gap-4 py-4">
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
                  <p className="text-sm text-muted">
                    {version && `${VERSIONS[version].label} · `}
                    {sizeLabel(size)}
                    {sizeNote(product, size) && ` · ${sizeNote(product, size)}`}
                  </p>
                  {custom && (
                    <p className="mt-0.5 text-sm">
                      <span className="font-display font-extrabold uppercase tracking-wide text-gold">{customLabel(custom)}</span>
                      <span className="text-muted"> · +{formatPrice(CUSTOM_PRICE)}</span>
                    </p>
                  )}
                </div>
                <p className="shrink-0 font-display text-lg font-extrabold">{formatPrice(total)}</p>
              </div>
              <div className="mt-auto flex items-center justify-between pt-3">
                <div className="flex h-9 items-center border border-line" role="group" aria-label={`Cantidad de ${label}`}>
                  <button
                    type="button"
                    onClick={() => setQty(id, qty - 1)}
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
                    onClick={() => setQty(id, qty + 1)}
                    disabled={qty >= max}
                    aria-label={`Una más de ${label}`}
                    className="grid h-full w-9 place-items-center text-lg hover:text-gold disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(id)}
                  className="text-sm text-muted underline-offset-4 hover:text-chalk hover:underline"
                  aria-label={`Quitar ${label}`}
                >
                  Quitar
                </button>
              </div>
              {qty >= max && (
                <p className="mt-1 text-xs text-gold">
                  {max === 1 ? "Unidad única" : `Máximo disponible${size === "Única" ? "" : ` en talla ${size}`}`}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
