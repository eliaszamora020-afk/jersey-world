"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useCart } from "./cart";
import { useCheckout } from "./checkout";

/** Carga lo guardado en el teléfono una vez montada la página. Va una vez en el layout. */
export function StoreHydrator() {
  useEffect(() => {
    void useCart.persist.rehydrate();
    void useCheckout.persist.rehydrate();
  }, []);
  return null;
}

type PersistedStore = { persist: { onFinishHydration: (fn: () => void) => () => void; hasHydrated: () => boolean } };

/** true cuando el store ya cargó lo guardado (en el servidor siempre es false). */
function useHydrated(store: PersistedStore) {
  return useSyncExternalStore(
    (onChange) => store.persist.onFinishHydration(onChange),
    () => store.persist.hasHydrated(),
    () => false,
  );
}

export const useCartReady = () => useHydrated(useCart);
export const useCheckoutReady = () => useHydrated(useCheckout);
