import Link from "next/link";
import { type Product, SALE_PRICE } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { ProductCard } from "./ProductCard";

/**
 * Liquidación de fin de año: titular grande con el precio único y una fila que se
 * desliza con el dedo (scroll-snap, sin JavaScript) con todo lo que entra en la promo.
 */
export function SaleSection({ products }: { products: Product[] }) {
  return (
    <section id="liquidacion" aria-labelledby="liquidacion-titulo" className="relative overflow-hidden bg-gold py-16 text-ink md:py-24">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-x-8 gap-y-4 px-5 md:px-10">
        <div>
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.2em]">Liquidación de fin de año</p>
          <h2 id="liquidacion-titulo" data-reveal="title" className="mt-1 font-display text-[clamp(3.5rem,15vw,9rem)] font-black uppercase leading-[0.82]">
            Todo a {formatPrice(SALE_PRICE)}
          </h2>
          <p className="mt-3 max-w-md text-base font-medium">
            {products.length} productos, unidades y tallas únicas. Cuando se va, se fue.
          </p>
        </div>
        <Link
          href="/catalogo?oferta=liquidacion"
          className="inline-flex h-12 shrink-0 items-center bg-ink px-6 font-display text-base font-black uppercase tracking-wider text-gold transition-colors hover:bg-ink-2 hover:text-chalk"
        >
          Ver toda la liquidación →
        </Link>
      </div>

      <ul
        aria-label="Productos en liquidación"
        className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-4 [scrollbar-width:none] md:scroll-px-10 md:gap-6 md:px-10 [&::-webkit-scrollbar]:hidden"
      >
        {products.map((p) => (
          <li key={p.slug} data-reveal="item" className="w-[44vw] shrink-0 snap-start rounded-sm bg-ink p-3 text-chalk sm:w-[30vw] md:w-[22vw] lg:w-[17vw]">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}
