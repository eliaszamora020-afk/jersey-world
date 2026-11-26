"use client";

import { type FormEvent, type ReactNode, useState } from "react";
import { type Department, DEPARTMENTS } from "@/data/honduras";
import type { Customer } from "@/lib/order";

type Props = {
  initial: Customer;
  onSubmit: (customer: Customer) => void;
};

const input =
  "h-12 w-full border border-line bg-ink px-3 text-base text-chalk placeholder:text-muted/60 hover:border-chalk/40 focus:border-gold focus:outline-none user-invalid:border-red-400";

/** Paso 1: datos de contacto y dirección de entrega. */
export function CustomerForm({ initial, onSubmit }: Props) {
  const [c, setC] = useState(initial);
  const set = <K extends keyof Customer>(key: K) => (value: Customer[K]) => setC((prev) => ({ ...prev, [key]: value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ ...c, name: c.name.trim(), city: c.city.trim(), address: c.address.trim(), notes: c.notes.trim() });
  };

  return (
    <form onSubmit={submit} className="grid gap-5">
      <Field label="Nombre completo" id="nombre">
        <input id="nombre" required autoComplete="name" value={c.name} onChange={(e) => set("name")(e.target.value)} className={input} />
      </Field>
      <Field label="Teléfono (WhatsApp)" id="telefono" hint="8 dígitos, por ejemplo 9876-5432">
        <input
          id="telefono"
          aria-describedby="telefono-ayuda"
          required
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          pattern="[2-9][0-9]{3}[\- ]?[0-9]{4}"
          title="8 dígitos, por ejemplo 9876-5432"
          value={c.phone}
          onChange={(e) => set("phone")(e.target.value)}
          className={input}
        />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Departamento" id="departamento">
          <div className="relative">
            <select
              id="departamento"
              required
              autoComplete="address-level1"
              value={c.department}
              onChange={(e) => set("department")(e.target.value as Department)}
              className={`${input} appearance-none pr-9`}
            >
              <option value="" disabled>
                Elige…
              </option>
              {DEPARTMENTS.map((d) => (
                <option key={d}>{d}</option>
              ))}
            </select>
            <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </div>
        </Field>
        <Field label="Ciudad o municipio" id="ciudad">
          <input id="ciudad" required autoComplete="address-level2" value={c.city} onChange={(e) => set("city")(e.target.value)} className={input} />
        </Field>
      </div>
      <Field label="Dirección y punto de referencia" id="direccion" hint="Colonia, calle, casa y una referencia para el repartidor">
        <textarea
          id="direccion"
          aria-describedby="direccion-ayuda"
          required
          rows={3}
          autoComplete="street-address"
          value={c.address}
          onChange={(e) => set("address")(e.target.value)}
          className={`${input} h-auto py-3`}
        />
      </Field>
      <Field label="Notas (opcional)" id="notas">
        <input id="notas" value={c.notes} onChange={(e) => set("notes")(e.target.value)} placeholder="Horario de entrega, regalo, etc." className={input} />
      </Field>
      <button
        type="submit"
        className="mt-2 flex h-14 items-center justify-center bg-gold font-display text-lg font-black uppercase tracking-wider text-ink transition-colors hover:bg-chalk"
      >
        Continuar al pago
      </button>
    </form>
  );
}

function Field({ label, id, hint, children }: { label: string; id: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-ayuda`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
