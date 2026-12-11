"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useGiftLeft } from "@/components/cart/GiftCapPicker";
import { formatPrice } from "@/lib/format";
import { GIFT_CAP } from "@/lib/giftCap";

/** Si se cambia la promo, cambiar la clave para que el pop-up nuevo le salga a todos otra vez. */
export const GIFT_POPUP_KEY = "jw-popup-gorra-gratis";

/**
 * Pop-up de la promo Gorra gratis: sale una sola vez por cliente, al entrar (después de la intro).
 * Imagen vertical en celular y horizontal desde tablet. Toda la imagen lleva al catálogo.
 * No sale en el panel, ni si ya se acabaron las 30 gorras.
 */
export function GiftPopup() {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const left = useGiftLeft();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (left === null || left === 0 || pathname.startsWith("/admin")) return;
    try {
      if (localStorage.getItem(GIFT_POPUP_KEY)) return;
    } catch {
      return;
    }
    // Si está la intro del balón, se espera a que termine
    const intro = document.getElementById("intro");
    const wait = intro && !intro.hasAttribute("data-off") ? 2600 : 1200;
    const t = setTimeout(() => setShow(true), wait);
    return () => clearTimeout(t);
    // Solo al entrar a la página: navegar después no lo vuelve a programar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  useEffect(() => {
    const dialog = ref.current;
    if (!show || !dialog || dialog.open) return;
    dialog.showModal();
    // El foco arranca en cerrar (no en la imagen): con teclado se sale con Enter o Esc
    dialog.querySelector<HTMLButtonElement>("button[aria-label='Cerrar']")?.focus({ focusVisible: false } as FocusOptions);
    try {
      localStorage.setItem(GIFT_POPUP_KEY, "1");
    } catch {
      // Sin almacenamiento: vuelve a salir en la próxima visita
    }
  }, [show]);

  if (!show) return null;
  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      onClose={() => setShow(false)}
      onClick={(e) => e.target === ref.current && close()}
      aria-label="Promoción: gorra gratis"
      className="m-auto w-[min(92vw,420px)] animate-rise overflow-visible bg-transparent p-0 text-chalk backdrop:bg-black/75 backdrop:backdrop-blur-sm sm:w-[min(92vw,760px)]"
    >
      <div className="relative">
        <Link href="/catalogo" onClick={close} className="block outline-offset-4 focus-visible:outline-2 focus-visible:outline-gold">
          <span className="sr-only">
            Comprar ahora: gorra gratis para los primeros {GIFT_CAP.limit} compradores con compras de {formatPrice(GIFT_CAP.minimum)} en
            adelante. Solo en la página web.
          </span>
          <Image
            src="/images/promos/gorra-gratis-vertical.jpg"
            alt=""
            width={1080}
            height={1350}
            sizes="92vw"
            className="h-auto w-full shadow-2xl sm:hidden"
            preload
          />
          <Image
            src="/images/promos/gorra-gratis-popup.jpg"
            alt=""
            width={1200}
            height={800}
            sizes="760px"
            className="hidden h-auto w-full shadow-2xl sm:block"
            preload
          />
        </Link>
        <button
          type="button"
          onClick={close}
          aria-label="Cerrar"
          className="absolute -right-2 -top-2 grid size-11 place-items-center rounded-full border border-chalk/30 bg-ink text-2xl leading-none text-chalk shadow-lg transition-colors hover:border-gold hover:text-gold sm:-right-4 sm:-top-4"
        >
          ×
        </button>
      </div>
    </dialog>
  );
}
