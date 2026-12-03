import Link from "next/link";
import { caps, isOnSale, jerseys, products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { CapCarousel } from "@/components/caps/CapCarousel";
import { SaleSection } from "@/components/SaleSection";
import { TrustStrip } from "@/components/TrustStrip";
import { VestidorHero } from "@/components/vestidor/VestidorHero";
import { PromoCarousel } from "@/components/promos/PromoCarousel";
import { PROMOS } from "@/data/promos";
import { Marquee } from "@/components/motion/Marquee";
import { PageTransition } from "@/components/motion/PageTransition";
import { Reveal } from "@/components/motion/Reveal";

export default function Home() {
  const launches = [...jerseys.filter((p) => !isOnSale(p))].sort((a, b) => Number(b.badge === "Nuevo") - Number(a.badge === "Nuevo")).slice(0, 4);

  return (
    <PageTransition>
      <PromoCarousel promos={PROMOS} />

      {/* El vestidor es de nuevos ingresos: la liquidación tiene su propia sección más abajo */}
      <VestidorHero products={jerseys.filter((p) => !isOnSale(p))} />

      <Marquee items={["Liquidación: todo a L500", "Envíos a todo Honduras", "Personaliza tu camisa", "Gorras nuevas", "Pedidos por WhatsApp"]} />

      <Reveal>
        <section id="lanzamientos" aria-labelledby="lanzamientos-titulo" className="mx-auto max-w-[1400px] px-5 py-20 md:px-10 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <h2 id="lanzamientos-titulo" data-reveal="title" className="font-display text-[clamp(2.75rem,11vw,4.5rem)] font-black uppercase leading-[0.85]">
              Lanzamientos
            </h2>
            <Link href="/catalogo" className="-my-3 shrink-0 py-3 font-display text-sm font-extrabold uppercase tracking-[0.18em] text-gold hover:text-chalk">
              Ver todo →
            </Link>
          </div>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {launches.map((p) => (
              <li key={p.slug} data-reveal="item">
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      </Reveal>

      <Reveal>
        <section id="gorras" aria-labelledby="gorras-titulo" className="border-t border-line py-20 md:py-28">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-end justify-between gap-x-6 gap-y-3 px-5 md:px-10">
            <div>
              <p className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-gold">Nueva colección</p>
              <h2 id="gorras-titulo" data-reveal="title" className="mt-2 font-display text-[clamp(2.75rem,11vw,4.5rem)] font-black uppercase leading-[0.85]">
                Gorras
              </h2>
            </div>
            <Link href="/catalogo?categoria=gorra" className="-my-3 shrink-0 py-3 font-display text-sm font-extrabold uppercase tracking-[0.18em] text-gold hover:text-chalk">
              Ver todas →
            </Link>
          </div>
          <div className="mt-6 md:mt-4">
            <CapCarousel caps={caps} />
          </div>
        </section>
      </Reveal>

      <Reveal>
        <SaleSection products={products.filter(isOnSale)} />
      </Reveal>

      <Reveal>
        <TrustStrip />
      </Reveal>
    </PageTransition>
  );
}
