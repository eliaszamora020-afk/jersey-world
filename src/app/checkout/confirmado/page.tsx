import type { Metadata } from "next";
import { OrderConfirmation } from "@/components/checkout/OrderConfirmation";

export const metadata: Metadata = { title: "Pedido listo", robots: { index: false } };

export default function ConfirmadoPage() {
  return (
    <div className="mx-auto max-w-[760px] px-5 pb-24 pt-28 md:px-10 md:pt-36">
      <OrderConfirmation />
    </div>
  );
}
