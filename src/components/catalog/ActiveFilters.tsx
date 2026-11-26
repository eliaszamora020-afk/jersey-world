import { type Filters, type Group, GROUPS, type Option, PRICE_RANGES } from "@/lib/catalog";

type Props = {
  filters: Filters;
  options: Record<Group, Option[]>;
  onChange: (filters: Filters) => void;
  onClear: () => void;
};

export function ActiveFilters({ filters, options, onChange, onClear }: Props) {
  const chips = [
    ...GROUPS.flatMap(({ id }) =>
      filters[id].map((value) => ({
        key: `${id}-${value}`,
        label: id === "talla" ? `Talla ${value}` : (options[id].find((o) => o.value === value)?.label ?? value),
        remove: () => onChange({ ...filters, [id]: filters[id].filter((v) => v !== value) }),
      })),
    ),
    ...(filters.precio
      ? [
          {
            key: "precio",
            label: PRICE_RANGES.find((r) => r.id === filters.precio)!.label,
            remove: () => onChange({ ...filters, precio: null }),
          },
        ]
      : []),
  ];

  if (!chips.length) return null;

  return (
    <ul aria-label="Filtros activos" className="mt-4 flex flex-wrap items-center gap-2">
      {chips.map((chip) => (
        <li key={chip.key}>
          <button
            type="button"
            onClick={chip.remove}
            aria-label={`Quitar filtro ${chip.label}`}
            className="flex h-9 items-center gap-2 rounded-full border border-chalk/25 bg-ink-2 pl-4 pr-3 text-sm transition-colors hover:border-gold"
          >
            {chip.label}
            <span aria-hidden className="text-base leading-none text-muted">×</span>
          </button>
        </li>
      ))}
      <li>
        <button type="button" onClick={onClear} className="h-9 px-2 text-sm text-gold underline-offset-4 hover:underline">
          Limpiar todo
        </button>
      </li>
    </ul>
  );
}
