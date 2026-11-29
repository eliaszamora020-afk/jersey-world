import Link from "next/link";
import { type Product, sizesOf, stockOf, TYPE_LABEL, totalStock } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { productInquiry } from "@/lib/whatsapp";

type Props = {
  products: Product[];
  active: number;
  open: boolean;
  onPrev: () => void;
  onNext: () => void;
  onOpen: () => void;
  onClose: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** Ficha de la camisa al centro del riel. Al abrirla muestra tallas y los botones de compra. */
export function ShirtCaption({ products, active, open, onPrev, onNext, onOpen, onClose }: Props) {
  const p = products[active];
  const stock = totalStock(p);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto max-w-[1400px] px-5 pb-6 md:px-10 md:pb-10">
      <div className="pointer-events-auto max-w-md" aria-live="polite">
        <p className="font-display text-sm font-extrabold tracking-[0.25em] text-muted">
          <span className="text-chalk">{pad(active + 1)}</span> / {pad(products.length)}
        </p>
        <div key={p.slug} className="animate-rise">
          <p className="mt-2 font-display text-xs font-extrabold uppercase tracking-[0.25em] text-gold">
            {TYPE_LABEL[p.type]} · {p.season}
            {p.badge && <span className="ml-3 whitespace-nowrap bg-gold px-1.5 py-0.5 text-ink">{p.badge}</span>}
          </p>
          <h2 className="mt-1 font-display text-[2.1rem] font-black uppercase leading-[0.9] md:text-6xl">{p.name}</h2>
          <p className="mt-1 font-display text-2xl font-extrabold md:mt-2 md:text-3xl">{formatPrice(p.price)}</p>

          {open && (
            <div className="mt-4">
              <p className="sr-only">Tallas disponibles:</p>
              <ul className="flex gap-1.5">
                {sizesOf(p).map((s) => (
                  <li
                    key={s}
                    className={`grid h-9 min-w-11 px-1.5 place-items-center border font-display text-sm font-extrabold ${
                      stockOf(p, s) ? "border-chalk/40" : "border-line text-muted/60 line-through"
                    }`}
                  >
                    {s}
                  </li>
                ))}
              </ul>
              {stock <= 6 && <p className="mt-2 text-sm text-gold">Quedan {stock} unidades</p>}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2 md:mt-5">
            {open ? (
              <>
                <Link
                  href={`/producto/${p.slug}`}
                  className="flex h-12 items-center bg-gold px-6 font-display text-base font-black uppercase tracking-wider text-ink transition-colors hover:bg-chalk"
                >
                  Elegir talla
                </Link>
                <a
                  href={productInquiry(p.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-12 items-center border border-chalk/30 px-5 font-display text-base font-extrabold uppercase tracking-wider transition-colors hover:border-whatsapp hover:text-whatsapp"
                >
                  WhatsApp
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar detalle"
                  className="grid size-12 place-items-center border border-chalk/30 text-xl transition-colors hover:border-chalk"
                >
                  ×
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpen}
                className="flex h-12 items-center bg-chalk px-6 font-display text-base font-black uppercase tracking-wider text-ink transition-colors hover:bg-gold"
              >
                Ver de cerca
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Al lado del botón de WhatsApp; en celular se ocultan con la ficha abierta (se navega deslizando) */}
      <div className={`pointer-events-auto absolute bottom-6 right-24 flex gap-2 md:bottom-10 md:right-28 ${open ? "max-md:hidden" : ""}`}>
        <ArrowButton label="Camisa anterior" disabled={active === 0} onClick={onPrev} flip />
        <ArrowButton label="Camisa siguiente" disabled={active === products.length - 1} onClick={onNext} />
      </div>
    </div>
  );
}

function ArrowButton({ label, disabled, onClick, flip }: { label: string; disabled: boolean; onClick: () => void; flip?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-12 place-items-center rounded-full border border-chalk/30 bg-ink/50 backdrop-blur transition-colors hover:border-gold hover:text-gold disabled:opacity-30 md:size-14"
    >
      <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className={flip ? "rotate-180" : ""}>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}
