"use client";

import { useId } from "react";
import { addressComplete } from "@/config/shipping";
import { DEPARTMENTS, type Department } from "@/data/honduras";
import { useCheckout } from "@/store/checkout";

const field =
  "h-11 w-full border bg-ink px-3 text-base text-chalk placeholder:text-muted/60 focus:border-gold focus:outline-none aria-[invalid=true]:border-gold";

/** Departamento, ciudad y dirección para el envío a domicilio. */
export function AddressFields() {
  const id = useId();
  const address = useCheckout((s) => s.address);
  const setAddress = useCheckout((s) => s.setAddress);
  const error = useCheckout((s) => s.addressError);
  const missing = (value: string) => error && value.trim() === "";

  return (
    <div className="mt-3 grid gap-3" data-address>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor={`${id}-dep`} className="mb-1 block text-xs font-semibold text-chalk/80">
            Departamento
          </label>
          <select
            id={`${id}-dep`}
            data-address-first
            value={address.department}
            onChange={(e) => setAddress({ ...address, department: e.target.value as Department | "" })}
            aria-invalid={missing(address.department)}
            className={`${field} border-line ${address.department ? "" : "text-muted/80"}`}
          >
            <option value="">Elegir…</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-city`} className="mb-1 block text-xs font-semibold text-chalk/80">
            Ciudad
          </label>
          <input
            id={`${id}-city`}
            value={address.city}
            onChange={(e) => setAddress({ ...address, city: e.target.value })}
            autoComplete="address-level2"
            placeholder="Ej. Tegucigalpa"
            aria-invalid={missing(address.city)}
            className={`${field} border-line`}
          />
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-line`} className="mb-1 block text-xs font-semibold text-chalk/80">
          Dirección y referencia
        </label>
        <textarea
          id={`${id}-line`}
          value={address.line}
          onChange={(e) => setAddress({ ...address, line: e.target.value })}
          autoComplete="street-address"
          rows={2}
          placeholder="Colonia, calle, casa y una referencia"
          aria-invalid={missing(address.line)}
          className={`${field} h-auto resize-none border-line py-2`}
        />
      </div>
      {error && !addressComplete(address) && (
        <p className="text-sm text-gold" role="alert">
          Completa dónde te lo entregamos para mandar el pedido.
        </p>
      )}
    </div>
  );
}
