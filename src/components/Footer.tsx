import Link from "next/link";
import { store } from "@/config/store";
import { Wordmark } from "./Wordmark";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-10 px-5 py-14 md:flex-row md:justify-between md:px-10">
        <div className="max-w-xs">
          <Wordmark />
          <p className="mt-4 text-sm leading-relaxed text-muted">{store.tagline}. Pedidos y dudas por WhatsApp.</p>
        </div>
        <nav aria-label="Pie de página" className="grid grid-cols-2 gap-x-16 gap-y-3 text-sm">
          <Link href="/catalogo" className="text-chalk/80 hover:text-gold">Catálogo</Link>
          <Link href="/#envios" className="text-chalk/80 hover:text-gold">Envíos y cambios</Link>
          <Link href="/carrito" className="text-chalk/80 hover:text-gold">Carrito</Link>
          <a href={`mailto:${store.email}`} className="text-chalk/80 hover:text-gold">{store.email}</a>
        </nav>
      </div>
      <p className="border-t border-line px-5 py-5 text-center text-xs text-muted md:px-10">
        © {new Date().getFullYear()} {store.name}. Precios en Lempiras (L).
      </p>
    </footer>
  );
}
