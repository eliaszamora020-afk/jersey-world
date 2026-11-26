import type { Metadata } from "next";
import { products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Todas las camisas disponibles: locales, visitas, alternas y ediciones especiales.",
};

export default function CatalogoPage() {
  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <h1 className="font-display text-6xl font-black uppercase leading-none md:text-8xl">Catálogo</h1>
      <p className="mt-3 text-muted">{products.length} camisas disponibles</p>
      {/* Filtros por equipo, liga, temporada, tipo, talla y precio: etapa 2. */}
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
        {products.map((p) => (
          <li key={p.slug}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </div>
  );
}
