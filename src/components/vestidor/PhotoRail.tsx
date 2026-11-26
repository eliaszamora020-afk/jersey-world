import Image from "next/image";
import type { Product } from "@/data/products";

type Props = {
  products: Product[];
  active: number;
  hidden: boolean;
  onSelect: (index: number) => void;
};

/**
 * Versión con fotos del vestidor: se ve mientras carga el 3D y queda como
 * alternativa en equipos sin WebGL (se desliza con scroll horizontal).
 */
export function PhotoRail({ products, active, hidden, onSelect }: Props) {
  return (
    <div
      aria-hidden={hidden}
      className={`absolute inset-0 flex items-center transition-opacity duration-700 ${hidden ? "pointer-events-none opacity-0" : ""}`}
    >
      <div aria-hidden className="absolute inset-x-0 top-[34%] h-[3px] bg-gradient-to-r from-transparent via-chalk/40 to-transparent" />
      <ul className="relative flex w-full snap-x snap-mandatory gap-4 overflow-x-auto px-[18vw] pt-[8vh] [scrollbar-width:none] md:gap-8 md:px-[8vw]">
        {products.map((p, i) => (
          <li key={p.slug} className="shrink-0 snap-center">
            <button
              type="button"
              onClick={() => onSelect(i)}
              tabIndex={hidden ? -1 : 0}
              className={`relative block h-[46vh] w-[64vw] transition-opacity md:h-[50vh] md:w-[19vw] ${i === active ? "" : "opacity-70"}`}
            >
              <Image
                src={p.images.front}
                alt={`Camisa ${p.name}`}
                fill
                preload={i === 0}
                loading={i < 2 ? "eager" : "lazy"}
                sizes="(min-width: 768px) 19vw, 64vw"
                className="object-contain object-top"
              />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
