import type { Metadata } from "next";
import { CartPage } from "@/components/cart/CartPage";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata: Metadata = { title: "Carrito", robots: { index: false } };

export default function CarritoPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
        <h1 className="mb-8 font-display text-6xl font-black uppercase leading-none md:text-8xl">Tu carrito</h1>
        <CartPage />
      </div>
    </PageTransition>
  );
}
