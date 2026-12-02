"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_DELIVERY, type Delivery } from "@/config/shipping";
import type { Order } from "@/lib/order";

type CheckoutState = {
  /** Envío o pickup: se recuerda para la próxima compra. */
  delivery: Delivery;
  lastOrder: Order | null;
  setDelivery: (delivery: Delivery) => void;
  setLastOrder: (order: Order) => void;
};

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      delivery: DEFAULT_DELIVERY,
      lastOrder: null,
      setDelivery: (delivery) => set({ delivery }),
      setLastOrder: (lastOrder) => set({ lastOrder }),
    }),
    {
      name: "jw-checkout",
      version: 2,
      // Lo guardado con la versión anterior (datos del formulario y pedidos sin totales) se descarta
      migrate: () => ({ delivery: DEFAULT_DELIVERY, lastOrder: null }),
      skipHydration: true,
    },
  ),
);
