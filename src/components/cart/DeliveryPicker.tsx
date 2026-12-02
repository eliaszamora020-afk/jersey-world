"use client";

import { useId } from "react";
import { PICKUP_POINTS, SHIPPING_COST } from "@/config/shipping";
import { formatPrice } from "@/lib/format";
import { useCheckout } from "@/store/checkout";
import { AddressFields } from "./AddressFields";

const option =
  "flex min-h-12 cursor-pointer items-center justify-between gap-3 border border-line px-3 py-2 text-sm transition-colors hover:border-chalk/60 has-[:checked]:border-gold has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold";

/** Envío a domicilio (L85, con la dirección) o pickup gratis en San Pedro Sula, con el punto de retiro. */
export function DeliveryPicker() {
  const delivery = useCheckout((s) => s.delivery);
  const setDelivery = useCheckout((s) => s.setDelivery);
  // El carrito puede estar dos veces en la página (cajón y /carrito): cada uno con su grupo de opciones
  const name = useId();

  return (
    <fieldset>
      <legend className="font-display text-sm font-extrabold uppercase tracking-[0.18em] text-chalk/80">Entrega</legend>
      <div className="mt-2 grid gap-2">
        <label className={option}>
          <span className="flex items-center gap-2.5">
            <input
              type="radio"
              name={name}
              checked={delivery.mode === "envio"}
              onChange={() => setDelivery({ mode: "envio" })}
              className="size-4 accent-gold"
            />
            Envío a todo Honduras
          </span>
          <span className="tabular-nums">{formatPrice(SHIPPING_COST)}</span>
        </label>
        <label className={option}>
          <span className="flex items-center gap-2.5">
            <input
              type="radio"
              name={name}
              checked={delivery.mode === "pickup"}
              onChange={() => setDelivery({ mode: "pickup", point: delivery.mode === "pickup" ? delivery.point : PICKUP_POINTS[0] })}
              className="size-4 accent-gold"
            />
            Pickup en San Pedro Sula
          </span>
          <span className="text-gold">Gratis</span>
        </label>
      </div>
      {delivery.mode === "envio" && <AddressFields />}
      {delivery.mode === "pickup" && (
        <div role="radiogroup" aria-label="Punto de pickup" className="mt-2 grid grid-cols-2 gap-2">
          {PICKUP_POINTS.map((point) => (
            <label key={point} className={`${option} justify-center text-center`}>
              <input
                type="radio"
                name={`${name}-pickup`}
                checked={delivery.point === point}
                onChange={() => setDelivery({ mode: "pickup", point })}
                className="sr-only"
              />
              {point}
            </label>
          ))}
        </div>
      )}
      {delivery.mode === "pickup" && <p className="mt-2 text-xs text-muted">El día y la hora del pickup se confirman por WhatsApp.</p>}
    </fieldset>
  );
}
