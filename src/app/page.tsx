import Link from "next/link";
import { products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { TrustStrip } from "@/components/TrustStrip";
import { VestidorHero } from "@/components/vestidor/VestidorHero";

export default function Home() {
  const launches = [...products].sort((a, b) => Number(b.badge === "Nuevo") - Number(a.badge === "Nuevo")).slice(0, 4);

  return (
    <>
      <VestidorHero products={products} />

      <section id="lanzamientos" aria-labelledby="lanzamientos-titulo" className="mx-auto max-w-[1400px] px-5 py-20 md:px-10 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2 id="lanzamientos-titulo" className="font-display text-[clamp(2.75rem,11vw,4.5rem)] font-black uppercase leading-[0.85]">
            Lanzamientos
          </h2>
          <Link href="/catalogo" className="shrink-0 font-display text-sm font-extrabold uppercase tracking-[0.18em] text-gold hover:text-chalk">
            Ver todo →
          </Link>
        </div>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {launches.map((p) => (
            <li key={p.slug}>
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>

      <TrustStrip />
    </>
  );
}
