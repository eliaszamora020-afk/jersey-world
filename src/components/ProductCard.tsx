import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { isOnSale, priceLabel, type Product, sizeLabel, sizesOf, stockOf, TYPE_LABEL } from "@/data/products";

/** `eager`: tarjetas que se ven al cargar (la primera suele ser la imagen más grande de la página). */
export function ProductCard({ product, eager = false }: { product: Product; eager?: boolean }) {
  return (
    <Link href={`/producto/${product.slug}`} className="group block">
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-sm bg-ink-2"
        style={{ backgroundImage: `radial-gradient(70% 55% at 50% 45%, ${product.color}33, transparent 70%)` }}
      >
        {product.badge && (
          <span className="absolute left-3 top-3 z-10 bg-gold px-2 py-1 font-display text-xs font-black uppercase tracking-wider text-ink">
            {product.badge}
          </span>
        )}
        {/* La foto "viaja" hasta la galería de la ficha al navegar */}
        <ViewTransition name={`camisa-${product.slug}`}>
          <Image
            src={product.images.front}
            alt={`${product.category === "gorra" ? "Gorra" : "Camisa"} ${product.name}, vista frontal`}
            fill
            preload={eager}
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-contain p-5 transition-transform duration-500 ease-athletic group-hover:-translate-y-1.5 group-hover:scale-[1.04]"
          />
        </ViewTransition>
      </div>
      {/* Si el nombre es largo y la pantalla angosta, el precio baja a la siguiente línea */}
      <div className="mt-3 flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <div className="min-w-0">
          <h3 className="font-display text-lg font-extrabold uppercase leading-tight tracking-wide">{product.name}</h3>
          <p className="text-sm text-muted">{TYPE_LABEL[product.type]} · {product.season}</p>
          {isOnSale(product) && <p className="mt-0.5 text-sm font-medium text-gold">{availableSizes(product)}</p>}
        </div>
        <p className="shrink-0 font-display text-lg font-extrabold text-gold">{priceLabel(product)}</p>
      </div>
    </Link>
  );
}

/** "Tallas S · XL" o "Talla única": en liquidación cada talla es una sola unidad. */
function availableSizes(product: Product) {
  const sizes = sizesOf(product).filter((s) => stockOf(product, s) > 0);
  if (!sizes.length) return "Agotada";
  if (sizes.length === 1) return sizeLabel(sizes[0]);
  return `Tallas ${sizes.join(" · ")}`;
}
