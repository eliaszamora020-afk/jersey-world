import type { SalesReport } from "@/lib/sales";

const dayLabel = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString("es-HN", { day: "numeric", month: "short", timeZone: "America/Tegucigalpa" });

/** Barras por día: visitantes (gris) y pedidos (dorado). Con tabla oculta para lectores de pantalla. */
export function DailyChart({ days }: { days: SalesReport["daily"] }) {
  const max = Math.max(1, ...days.map((d) => d.visitantes), ...days.map((d) => d.pedidos));
  const first = days[0]?.dia;
  const last = days.at(-1)?.dia;

  return (
    <div className="mt-4 border border-line bg-ink-2 p-4">
      <div className="flex items-center gap-4 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 bg-chalk/30" /> Visitantes
        </span>
        <span className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 bg-gold" /> Pedidos
        </span>
      </div>
      <div aria-hidden className="mt-4 flex h-40 items-end gap-[3px]">
        {days.map((d) => (
          <div key={d.dia} className="relative flex h-full flex-1 items-end" title={`${dayLabel(d.dia)}: ${d.visitantes} visitantes, ${d.pedidos} pedidos`}>
            <div className="w-full bg-chalk/25" style={{ height: `${(d.visitantes / max) * 100}%` }} />
            {d.pedidos > 0 && <div className="absolute inset-x-0 bottom-0 bg-gold" style={{ height: `${Math.max(3, (d.pedidos / max) * 100)}%` }} />}
          </div>
        ))}
      </div>
      {first && last && (
        <div aria-hidden className="mt-2 flex justify-between text-xs text-muted">
          <span>{dayLabel(first)}</span>
          <span>{dayLabel(last)}</span>
        </div>
      )}
      <table className="sr-only">
        <caption>Visitantes y pedidos por día</caption>
        <thead>
          <tr>
            <th>Día</th>
            <th>Visitantes</th>
            <th>Pedidos</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.dia}>
              <td>{dayLabel(d.dia)}</td>
              <td>{d.visitantes}</td>
              <td>{d.pedidos}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
