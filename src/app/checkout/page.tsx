import type { Metadata } from "next";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { PageTransition } from "@/components/motion/PageTransition";

export const metadata: Metadata = { title: "Finalizar pedido", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <PageTransition>
      <div className="mx-auto max-w-[1200px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
        <h1 className="mb-8 font-display text-5xl font-black uppercase leading-none md:text-7xl">Finalizar pedido</h1>
        <CheckoutFlow />
      </div>
    </PageTransition>
  );
}
