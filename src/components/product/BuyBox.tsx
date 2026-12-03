"use client";

import { type MouseEvent, useEffect, useRef, useState } from "react";
import { isOnSale, priceOf, type Product, type Size, sizeLabel, sizeNote, sizesOf, stockOf, type Version, VERSIONS } from "@/data/products";
import { SHIPPING_COST } from "@/config/shipping";
import { flyToCart } from "@/lib/flyToCart";
import { formatPrice } from "@/lib/format";
import { productInquiry } from "@/lib/whatsapp";
import { type Customization, CUSTOM_PRICE, isComplete } from "@/lib/customization";
import { qtyOfSize, stockCap, useCart } from "@/store/cart";
import { Personalize } from "./Personalize";
import { SizeGuide } from "./SizeGuide";

const LOW_STOCK = 3;

type Notice = "missing-size" | "missing-custom" | null;

/** Selector de talla, stock honesto y botones de compra (+ barra fija en celular). */
export function BuyBox({ product }: { product: Product }) {
  const sizes = sizesOf(product);
  // Talla única (gorras): ya viene elegida y no se muestra el selector
  const single = sizes.length === 1;
  const isJersey = product.category === "camisa";
  const onSale = isOnSale(product);
  const soldOut = sizes.every((s) => !stockOf(product, s));
  const [size, setSize] = useState<Size | null>(single && !soldOut ? sizes[0] : null);
  // Camisas nuevas: Fanático o Pro Player (arranca en Fanático, la más barata)
  const [version, setVersion] = useState<Version | undefined>(product.versions?.[0]);
  const [notice, setNotice] = useState<Notice>(null);
  const [ctaVisible, setCtaVisible] = useState(true);
  const sizesRef = useRef<HTMLFieldSetElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const [personalize, setPersonalize] = useState(false);
  const [custom, setCustom] = useState<Customization>({ name: "", number: "" });
  const add = useCart((s) => s.add);
  const openDrawer = useCart((s) => s.openDrawer);
  const inCart = useCart((s) => (size ? qtyOfSize(s.lines, product.slug, size) : 0));
  const unitPrice = priceOf(product, version) + (personalize ? CUSTOM_PRICE : 0);

  // La barra fija aparece solo cuando el botón principal quedó arriba, fuera de pantalla
  // (se revisa en cada scroll: un deslizón rápido puede saltarse el botón por completo)
  useEffect(() => {
    const check = () => {
      const el = ctaRef.current;
      if (el) setCtaVisible(el.getBoundingClientRect().bottom > 64);
    };
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  const askForSize = () => {
    setNotice("missing-size");
    sizesRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    sizesRef.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true });
  };

  const addToCart = (e: MouseEvent<HTMLButtonElement>) => {
    if (soldOut) return;
    if (!size) return askForSize();
    if (personalize && !isComplete(custom)) {
      setNotice("missing-custom");
      nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      nameRef.current?.focus({ preventScroll: true });
      return;
    }
    // Ya tiene en el carrito todas las unidades de esa talla: el botón lleva al carrito
    if (full) return openDrawer();
    add({ slug: product.slug, size, version, custom: personalize ? { name: custom.name.trim(), number: custom.number } : undefined });
    // Vuela desde la foto de la galería si está a la vista; si no, desde el botón tocado
    const photo = document.querySelector("[data-fly-source]")?.getBoundingClientRect();
    const from = photo && photo.bottom > 0 && photo.top < innerHeight ? photo : e.currentTarget.getBoundingClientRect();
    void flyToCart(product.images.front, from).then(openDrawer);
  };

  const left = size ? stockOf(product, size) : null;
  const full = size ? inCart >= stockCap(product.slug, size) : false;
  const cap = sizes[0] === "Única";
  const where = single ? "" : ` en talla ${size}`;
  const help = soldOut
    ? "Agotada por ahora. Pregúntanos por WhatsApp cuándo vuelve."
    : notice === "missing-size"
      ? "Elige tu talla para continuar."
      : full
        ? left === 1
          ? `Ya tienes en tu carrito la única unidad${where}.`
          : `Ya tienes en tu carrito todas las unidades disponibles${where}.`
        : left === null
          ? "El punto dorado marca las tallas con pocas unidades."
          : `${
              left <= LOW_STOCK
                ? left === 1
                  ? `¡Última unidad${where}!`
                  : `¡Quedan solo ${left}${where}!`
                : cap
                  ? "Disponible. Talla única con ajuste trasero."
                  : `Talla ${size} disponible.`
            }${size && sizeNote(product, size) ? ` Viene estampada ${sizeNote(product, size)}.` : ""}`;
  const ctaLabel = soldOut
    ? "Agotada"
    : full
      ? "Ya está en tu carrito · Ver carrito"
      : !size
      ? "Agregar al carrito"
      : single
        ? `Agregar al carrito · ${formatPrice(unitPrice)}`
        : `Agregar talla ${size} · ${formatPrice(unitPrice)}`;

  return (
    <div className="mt-8">
      {product.versions && (
        <fieldset className="mb-6">
          <legend className="font-display text-sm font-extrabold uppercase tracking-[0.18em] text-chalk/80">Versión</legend>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {product.versions.map((v) => (
              <label key={v} className="cursor-pointer">
                <input type="radio" name="version" value={v} checked={version === v} onChange={() => setVersion(v)} className="peer sr-only" />
                <span className="flex h-16 flex-col items-center justify-center border border-line transition-colors hover:border-chalk/60 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold">
                  <span className="font-display text-lg font-extrabold uppercase leading-none">{VERSIONS[v].label}</span>
                  <span className="mt-1 text-sm tabular-nums">{formatPrice(VERSIONS[v].price)}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-sm text-gold">
            Promo: 2 {VERSIONS.fanatico.label} por {formatPrice(VERSIONS.fanatico.pairPrice)} · 2 {VERSIONS.pro.label} por{" "}
            {formatPrice(VERSIONS.pro.pairPrice)} · o 3 más 1 gratis. El carrito aplica sola la que más te ahorra.
          </p>
        </fieldset>
      )}

      <fieldset ref={sizesRef} aria-describedby="talla-ayuda" hidden={single}>
        <legend className="sr-only">Talla</legend>
        <div className="flex items-center justify-between">
          <span aria-hidden className="font-display text-sm font-extrabold uppercase tracking-[0.18em] text-chalk/80">Talla</span>
          {isJersey && <SizeGuide />}
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {sizes.map((s) => {
            const stock = stockOf(product, s);
            return (
              <label key={s} className={stock ? "cursor-pointer" : "cursor-not-allowed"}>
                <input
                  type="radio"
                  name="talla"
                  value={s}
                  disabled={!stock}
                  checked={size === s}
                  onChange={() => {
                    setSize(s);
                    setNotice(null);
                  }}
                  className="peer sr-only"
                />
                <span className="relative grid h-14 place-items-center border border-line font-display text-xl font-extrabold transition-colors hover:border-chalk/60 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold peer-disabled:text-muted/40 peer-disabled:line-through">
                  {s}
                  {stock > 0 && stock <= LOW_STOCK && (
                    <span aria-hidden className={`absolute right-1.5 top-1.5 size-1.5 rounded-full ${size === s ? "bg-ink" : "bg-gold"}`} />
                  )}
                </span>
                <span className="sr-only">{stock ? `${stock} disponibles` : "agotada"}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {single && (
        <p className="font-display text-sm font-extrabold uppercase tracking-[0.18em] text-chalk/80">
          {sizeLabel(sizes[0])}
          {cap && " · Ajustable"}
        </p>
      )}
      <p id="talla-ayuda" className={`mt-3 min-h-5 text-sm ${notice === "missing-size" || full ? "text-gold" : "text-muted"}`} aria-live="polite">
        {help}
      </p>

      {/* Las de liquidación y las ediciones exclusivas se venden tal cual */}
      {isJersey && !onSale && product.personalizable === false && (
        <p className="mt-6 border border-line px-4 py-3.5 text-sm text-muted">
          <span className="block font-semibold text-chalk">Edición exclusiva</span>
          Se vende con su estampado original: no se personaliza con nombre y número.
        </p>
      )}
      {isJersey && !onSale && product.personalizable !== false && (
        <Personalize
          product={product}
          enabled={personalize}
          custom={custom}
          missing={notice === "missing-custom"}
          nameRef={nameRef}
          onToggle={(on) => {
            setPersonalize(on);
            setNotice(null);
          }}
          onChange={(next) => {
            setCustom(next);
            if (notice === "missing-custom") setNotice(null);
          }}
        />
      )}

      <button
        ref={ctaRef}
        type="button"
        onClick={addToCart}
        disabled={soldOut}
        className="mt-4 flex h-14 w-full items-center justify-center gap-3 bg-gold font-display text-lg font-black uppercase tracking-wider text-ink transition-colors hover:bg-chalk disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
      >
        {ctaLabel}
      </button>
      <a
        href={productInquiry(product.name, size ?? undefined, isJersey ? "la camisa" : "la gorra")}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 flex h-12 items-center justify-center gap-2 border border-chalk/25 font-display text-base font-extrabold uppercase tracking-wider transition-colors hover:border-whatsapp hover:text-whatsapp"
      >
        <WhatsIcon />
        Preguntar por WhatsApp
      </a>
      <p className="mt-3 text-sm text-muted">
        Envío a todo Honduras {formatPrice(SHIPPING_COST)} · Pickup gratis en San Pedro Sula
        {onSale && " · Liquidación: unidades y tallas únicas"}
      </p>

      {/* Barra fija en celular */}
      <div
        data-sticky-buy
        data-visible={!ctaVisible}
        aria-hidden={ctaVisible}
        className={`fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-ink/95 px-5 py-3 backdrop-blur transition-transform duration-300 ease-athletic md:hidden ${
          ctaVisible ? "translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base font-extrabold uppercase leading-tight">{product.name}</p>
          <p className="text-sm text-gold">
            {formatPrice(unitPrice)}
            {version && <span className="text-muted"> · {VERSIONS[version].label}</span>}
            {size && !single && <span className="text-muted"> · Talla {size}</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={addToCart}
          disabled={soldOut}
          tabIndex={ctaVisible ? -1 : 0}
          className="h-12 bg-gold px-5 font-display text-base font-black uppercase tracking-wider text-ink"
        >
          {soldOut ? "Agotada" : full ? "Ver carrito" : size ? "Agregar" : "Elegir talla"}
        </button>
      </div>
    </div>
  );
}

function WhatsIcon() {
  return (
    <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}
