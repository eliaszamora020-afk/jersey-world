import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };

// El carrito con Zustand + checkout llegan en la etapa 3.
export default function CarritoPage() {
  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-xl flex-col items-center justify-center px-5 pt-24 text-center">
      <h1 className="font-display text-6xl font-black uppercase leading-none">Tu carrito</h1>
      <p className="mt-4 text-muted">Todavía no agregaste camisas.</p>
      <Link
        href="/catalogo"
        className="mt-8 flex h-12 items-center bg-gold px-8 font-display text-base font-black uppercase tracking-wider text-ink hover:bg-chalk"
      >
        Ver catálogo
      </Link>
    </div>
  );
}
