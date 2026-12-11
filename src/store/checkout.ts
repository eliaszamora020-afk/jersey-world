"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type Address, DEFAULT_DELIVERY, type Delivery, EMPTY_ADDRESS } from "@/config/shipping";
import type { Order } from "@/lib/order";

type CheckoutState = {
  /** Envío o pickup y la dirección: se recuerdan para la próxima compra. */
  delivery: Delivery;
  address: Address;
  /** Se intentó mandar el pedido sin completar la dirección: se marcan los campos. */
  addressError: boolean;
  /** Llegó a la gorra gratis y quiso mandar el pedido sin elegirla: se marca el selector. */
  giftError: boolean;
  lastOrder: Order | null;
  setDelivery: (delivery: Delivery) => void;
  setAddress: (address: Address) => void;
  setAddressError: (on: boolean) => void;
  setGiftError: (on: boolean) => void;
  setLastOrder: (order: Order) => void;
};

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      delivery: DEFAULT_DELIVERY,
      address: EMPTY_ADDRESS,
      addressError: false,
      giftError: false,
      lastOrder: null,
      setDelivery: (delivery) => set({ delivery, addressError: false }),
      setAddress: (address) => set({ address, addressError: false }),
      setAddressError: (addressError) => set({ addressError }),
      setGiftError: (giftError) => set({ giftError }),
      setLastOrder: (lastOrder) => set({ lastOrder }),
    }),
    {
      name: "jw-checkout",
      version: 3,
      // Versiones anteriores: se conserva la forma de entrega; los pedidos viejos no tienen dirección
      migrate: (old) => ({
        delivery: (old as Partial<CheckoutState> | undefined)?.delivery ?? DEFAULT_DELIVERY,
        address: EMPTY_ADDRESS,
        lastOrder: null,
      }),
      partialize: ({ delivery, address, lastOrder }) => ({ delivery, address, lastOrder }),
      skipHydration: true,
    },
  ),
);
