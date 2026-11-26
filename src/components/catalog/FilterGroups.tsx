"use client";

import { useId } from "react";
import { type Filters, type Group, GROUPS, type Option, PRICE_RANGES } from "@/lib/catalog";

type Props = {
  filters: Filters;
  options: Record<Group, Option[]>;
  counts: Record<Group | "precio", Record<string, number>>;
  onChange: (filters: Filters) => void;
};

const legend = "font-display text-sm font-extrabold uppercase tracking-[0.18em] text-chalk";

export function FilterGroups({ filters, options, counts, onChange }: Props) {
  const priceName = useId();
  const toggle = (group: Group, value: string) => {
    const current = filters[group];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    onChange({ ...filters, [group]: next });
  };

  return (
    <div className="divide-y divide-line">
      {GROUPS.map(({ id, label }) => (
        <fieldset key={id} className="py-5 first:pt-0">
          <legend className={`${legend} float-left mb-3 w-full`}>{label}</legend>
          {id === "talla" ? (
            <div className="clear-left grid grid-cols-4 gap-2">
              {options.talla.map((o) => {
                const checked = filters.talla.includes(o.value);
                const disabled = !checked && !counts.talla[o.value];
                return (
                  <label key={o.value} className={disabled ? "cursor-not-allowed" : "cursor-pointer"}>
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggle("talla", o.value)}
                    />
                    <span className="grid h-11 place-items-center border border-line font-display text-base font-extrabold transition-colors hover:border-chalk/60 peer-checked:border-gold peer-checked:bg-gold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold peer-disabled:text-muted/40">
                      {o.label}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : (
            <ul className="clear-left space-y-1">
              {options[id].map((o) => {
                const checked = filters[id].includes(o.value);
                const count = counts[id][o.value] ?? 0;
                const disabled = !checked && count === 0;
                return (
                  <li key={o.value}>
                    <label className={`flex min-h-10 items-center gap-3 ${disabled ? "cursor-not-allowed text-muted/50" : "cursor-pointer"}`}>
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggle(id, o.value)}
                        className="size-[18px] shrink-0 accent-gold"
                      />
                      <span className="flex-1">{o.label}</span>
                      <span className="text-sm tabular-nums text-muted">{count}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </fieldset>
      ))}

      <fieldset className="py-5">
        <legend className={`${legend} float-left mb-3 w-full`}>Precio</legend>
        <ul className="clear-left space-y-1">
          {[{ id: null, label: "Cualquier precio" }, ...PRICE_RANGES].map((r) => {
            const count = r.id ? (counts.precio[r.id] ?? 0) : null;
            const checked = filters.precio === r.id;
            const disabled = count === 0 && !checked;
            return (
              <li key={r.id ?? "todos"}>
                <label className={`flex min-h-10 items-center gap-3 ${disabled ? "cursor-not-allowed text-muted/50" : "cursor-pointer"}`}>
                  <input
                    type="radio"
                    name={priceName}
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onChange({ ...filters, precio: r.id })}
                    className="size-[18px] shrink-0 accent-gold"
                  />
                  <span className="flex-1">{r.label}</span>
                  {count !== null && <span className="text-sm tabular-nums text-muted">{count}</span>}
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
    </div>
  );
}
