"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { activeCount, applyFilters, EMPTY_FILTERS, facetCounts, type Filters, type Group, type Option, toQuery } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { Flip, gsap, MOTION_OK } from "@/lib/gsap";
import { ActiveFilters } from "./ActiveFilters";
import { EmptyResults } from "./EmptyResults";
import { FilterGroups } from "./FilterGroups";
import { FilterSheet } from "./FilterSheet";
import { SortSelect } from "./SortSelect";

type Props = {
  products: Product[];
  options: Record<Group, Option[]>;
  initialFilters: Filters;
};

export function CatalogBrowser({ products, options, initialFilters }: Props) {
  const [filters, setFilters] = useState(initialFilters);
  const [sheetOpen, setSheetOpen] = useState(false);
  const list = useMemo(() => applyFilters(products, filters), [products, filters]);
  const counts = useMemo(() => facetCounts(products, filters), [products, filters]);
  const nActive = activeCount(filters);
  const grid = useRef<HTMLUListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  // Al filtrar u ordenar, las tarjetas viajan a su nuevo lugar y las nuevas entran creciendo
  useLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      duration: 0.5,
      ease: "power3.inOut",
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.4, delay: 0.15, ease: "power3.out" }),
    });
  }, [list]);

  const update = (next: Filters) => {
    if (grid.current && matchMedia(MOTION_OK).matches) flipState.current = Flip.getState(grid.current.children);
    setFilters(next);
    const q = toQuery(next);
    window.history.replaceState(null, "", q ? `?${q}` : window.location.pathname);
  };
  const clear = () => update({ ...EMPTY_FILTERS, orden: filters.orden });
  const plural = (n: number) => `${n} ${n === 1 ? "camisa" : "camisas"}`;

  return (
    <>
      <div className="sticky top-16 z-30 -mx-5 mt-8 flex items-center justify-between gap-3 border-y border-line bg-ink/90 px-5 py-3 backdrop-blur md:static md:mx-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
        <p className="whitespace-nowrap text-sm text-muted" aria-live="polite">
          <span className="font-semibold text-chalk">{plural(list.length)}</span>
          {nActive > 0 && <span className="max-md:sr-only"> con tus filtros</span>}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="flex h-10 shrink-0 items-center gap-2 border border-chalk/30 px-3 font-display text-sm font-extrabold uppercase tracking-wider md:hidden"
          >
            Filtrar
            {nActive > 0 && <span className="grid size-5 place-items-center rounded-full bg-gold text-xs text-ink">{nActive}</span>}
          </button>
          <SortSelect value={filters.orden} onChange={(orden) => update({ ...filters, orden })} />
        </div>
      </div>

      <ActiveFilters filters={filters} options={options} onChange={update} onClear={clear} />

      <div className="mt-6 grid gap-10 md:grid-cols-[230px_1fr] lg:gap-14">
        <aside aria-label="Filtros" className="hidden md:sticky md:top-28 md:block md:self-start">
          <FilterGroups filters={filters} options={options} counts={counts} onChange={update} />
        </aside>

        {list.length > 0 ? (
          <section aria-labelledby="resultados-titulo">
            <h2 id="resultados-titulo" className="sr-only">
              Camisas
            </h2>
            <ul ref={grid} className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-3">
              {list.map((p, i) => (
                <li key={p.slug} data-flip-id={p.slug}>
                  <ProductCard product={p} eager={i < 2} />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <EmptyResults onClear={clear} />
        )}
      </div>

      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onClear={clear}
        resultLabel={`Ver ${plural(list.length)}`}
        canClear={nActive > 0}
      >
        <FilterGroups filters={filters} options={options} counts={counts} onChange={update} />
      </FilterSheet>
    </>
  );
}
