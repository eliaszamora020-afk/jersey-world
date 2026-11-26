"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { type Customer, EMPTY_CUSTOMER, type Order } from "@/lib/order";

type CheckoutState = {
  /** Se recuerdan los datos para la próxima compra. */
  customer: Customer;
  lastOrder: Order | null;
  setCustomer: (customer: Customer) => void;
  setLastOrder: (order: Order) => void;
};

export const useCheckout = create<CheckoutState>()(
  persist(
    (set) => ({
      customer: EMPTY_CUSTOMER,
      lastOrder: null,
      setCustomer: (customer) => set({ customer }),
      setLastOrder: (lastOrder) => set({ lastOrder }),
    }),
    { name: "jw-checkout", version: 1, skipHydration: true },
  ),
);
