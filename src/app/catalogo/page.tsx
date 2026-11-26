import type { Metadata } from "next";
import { Suspense } from "react";
import { products } from "@/data/products";
import { buildOptions, EMPTY_FILTERS, parseFilters, toQuery } from "@/lib/catalog";
import { CatalogBrowser } from "@/components/catalog/CatalogBrowser";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Camisas de fútbol locales, visitas, alternas y ediciones especiales. Filtra por equipo, liga, temporada, talla y precio.",
  alternates: { canonical: "/catalogo" },
};

const options = buildOptions(products);

export default function CatalogoPage({ searchParams }: PageProps<"/catalogo">) {
  return (
    <PageTransition>
      <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
        <h1 className="font-display text-6xl font-black uppercase leading-none md:text-8xl">Catálogo</h1>
        {/* Mientras llegan los filtros de la URL se muestra el catálogo completo */}
        <Suspense fallback={<CatalogBrowser products={products} options={options} initialFilters={EMPTY_FILTERS} />}>
          <FilteredCatalog searchParams={searchParams} />
        </Suspense>
      </div>
    </PageTransition>
  );
}

async function FilteredCatalog({ searchParams }: { searchParams: PageProps<"/catalogo">["searchParams"] }) {
  const filters = parseFilters(await searchParams, options);
  return <CatalogBrowser key={toQuery(filters)} products={products} options={options} initialFilters={filters} />;
}
