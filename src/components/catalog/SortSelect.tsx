import { type Sort, SORTS } from "@/lib/catalog";

export function SortSelect({ value, onChange }: { value: Sort; onChange: (sort: Sort) => void }) {
  return (
    <label className="relative flex items-center">
      <span className="sr-only">Ordenar por</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Sort)}
        className="h-10 w-[7.5rem] appearance-none truncate border border-chalk/30 bg-ink pl-3 pr-8 text-sm min-[360px]:w-36 md:w-auto font-medium text-chalk hover:border-chalk/60"
      >
        {SORTS.map((s) => (
          <option key={s.id} value={s.id}>
            {s.label}
          </option>
        ))}
      </select>
      <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="pointer-events-none absolute right-3">
        <path d="m6 9 6 6 6-6" />
      </svg>
    </label>
  );
}
