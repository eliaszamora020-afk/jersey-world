import { type Product, products } from "@/data/products";
import { ProductCard } from "@/components/ProductCard";
import { Reveal } from "@/components/motion/Reveal";

/** Primero las del mismo equipo, luego las del mismo tipo. */
function related(product: Product, limit = 4) {
  const score = (p: Product) => (p.team === product.team ? 2 : 0) + (p.type === product.type ? 1 : 0);
  return products
    .filter((p) => p.slug !== product.slug && p.category === product.category && score(p) > 0)
    .sort((a, b) => score(b) - score(a))
    .slice(0, limit);
}

export function RelatedProducts({ product }: { product: Product }) {
  const list = related(product);
  if (!list.length) return null;

  return (
    <Reveal>
      <section aria-labelledby="relacionados-titulo" className="mx-auto max-w-[1400px] border-t border-line px-5 py-16 md:px-10 md:py-24">
        <h2 id="relacionados-titulo" data-reveal="title" className="font-display text-[clamp(2.5rem,9vw,4rem)] font-black uppercase leading-[0.85]">
          También te puede gustar
        </h2>
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {list.map((p) => (
            <li key={p.slug} data-reveal="item">
              <ProductCard product={p} />
            </li>
          ))}
        </ul>
      </section>
    </Reveal>
  );
}
