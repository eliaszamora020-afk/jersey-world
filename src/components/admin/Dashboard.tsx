import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { formatPrice } from "@/lib/format";
import { PERIODS, type PeriodId, type SalesReport } from "@/lib/sales";
import { DailyChart } from "./DailyChart";
import { OrderCard } from "./OrderCard";

const pct = (n: number | null) => (n === null ? "—" : `${(n * 100).toLocaleString("es-HN", { maximumFractionDigits: 1 })} %`);

/** Panel de ventas: de las visitas a los pedidos y de los pedidos a las ventas cerradas. */
export function Dashboard({ report: r, period }: { report: SalesReport; period: PeriodId }) {
  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-gold">Jersey World</p>
          <h1 className="mt-1 font-display text-5xl font-black uppercase leading-none md:text-6xl">Panel de ventas</h1>
        </div>
        <form action={logout}>
          <button type="submit" className="h-11 text-sm text-chalk/70 underline-offset-4 hover:text-gold hover:underline">
            Salir
          </button>
        </form>
      </header>

      <nav aria-label="Período" className="mt-6 flex gap-2 overflow-x-auto">
        {PERIODS.map((p) => (
          <Link
            key={p.id}
            href={`/admin?dias=${p.id}`}
            aria-current={p.id === period ? "page" : undefined}
            className="flex h-10 shrink-0 items-center border border-line px-4 text-sm font-semibold aria-[current=page]:border-gold aria-[current=page]:bg-gold aria-[current=page]:text-ink"
          >
            {p.label}
          </Link>
        ))}
      </nav>

      <section aria-label="Resumen" className="mt-6 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
        <Kpi label="Visitantes" value={r.visitantes.toLocaleString("es-HN")} note="Personas distintas por día" />
        <Kpi label="Pedidos enviados" value={r.pedidos.toLocaleString("es-HN")} note="Llegaron a tu WhatsApp" />
        <Kpi label="Conversión" value={pct(r.conversion)} note="Visitantes que hicieron pedido" highlight />
        <Kpi label="Por cerrar" value={r.pendientes.toLocaleString("es-HN")} note="Pedidos sin marcar" highlight={r.pendientes > 0} />
        <Kpi label="Ventas pagadas" value={r.pagados.toLocaleString("es-HN")} note={`Cierre: ${pct(r.cierre)} de los pedidos`} />
        <Kpi label="Ingresos" value={formatPrice(r.ingresos)} note="Solo pedidos pagados" />
        <Kpi label="Ticket promedio" value={r.ticket === null ? "—" : formatPrice(r.ticket)} note="Por venta pagada" />
        <Kpi label="Productos vendidos" value={r.camisas.toLocaleString("es-HN")} note="Unidades pagadas" />
      </section>

      <p className="mt-4 flex flex-wrap items-baseline gap-x-2 border border-gold/40 bg-gold/5 px-4 py-3 text-sm">
        <span className="font-display font-black uppercase tracking-wide text-gold">Gorra gratis</span>
        <span>
          {r.gorrasGratis.dadas} de {r.gorrasGratis.limite} pedidas ·{" "}
          <strong>{Math.max(0, r.gorrasGratis.limite - r.gorrasGratis.dadas)} disponibles</strong>
        </span>
        <span className="text-muted">(los pedidos cancelados devuelven la gorra al conteo)</span>
      </p>

      <section aria-labelledby="diario-titulo" className="mt-10">
        <h2 id="diario-titulo" className="font-display text-2xl font-black uppercase">Visitantes y pedidos por día</h2>
        <DailyChart days={r.daily} />
      </section>

      <div className="mt-10 grid gap-8 md:grid-cols-3">
        <Ranking title="Camisas más pedidas" rows={r.topCamisas} unit="u." />
        <Ranking title="Gorras más pedidas" rows={r.topGorras} unit="u." />
        <Ranking
          title="Promos usadas"
          rows={r.promos.map((p) =>
            p.unidades ? [p.nombre, p.unidades, `${p.unidades} u.`] : [p.nombre, p.pedidos, `${p.pedidos} ped. · −${formatPrice(p.monto)}`],
          )}
          unit="ped."
        />
        <Ranking title="Tallas" rows={r.sizes.map((s) => [s.talla, s.unidades])} unit="u." />
        <Ranking title="De dónde piden" rows={r.places.map((p) => [p.lugar, p.pedidos])} unit="ped." />
      </div>

      <section aria-labelledby="pedidos-titulo" className="mt-12">
        <h2 id="pedidos-titulo" className="font-display text-2xl font-black uppercase">Pedidos</h2>
        <p className="mt-1 text-sm text-muted">Márcalos como pagados cuando cierres la venta por WhatsApp: así sabes cuánto vendió la página de verdad.</p>
        {r.orders.length ? (
          <ul className="mt-5 grid gap-3">
            {r.orders.map((o) => (
              <OrderCard key={o.id} order={o} />
            ))}
          </ul>
        ) : (
          <p className="mt-5 border border-line px-5 py-8 text-center text-muted">
            Todavía no hay pedidos en este período. Aparecen aquí en cuanto alguien toca &quot;Enviar pedido por WhatsApp&quot;.
          </p>
        )}
      </section>
    </div>
  );
}

function Kpi({ label, value, note, highlight = false }: { label: string; value: string; note: string; highlight?: boolean }) {
  return (
    <div className="bg-ink-2 p-4 md:p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{label}</p>
      <p className={`mt-1 font-display text-3xl font-black tabular-nums md:text-4xl ${highlight ? "text-gold" : ""}`}>{value}</p>
      <p className="mt-1 text-xs text-muted">{note}</p>
    </div>
  );
}

/** Filas: [nombre, cantidad] o [nombre, cantidad, texto que reemplaza "cantidad unidad"]. */
function Ranking({ title, rows, unit }: { title: string; rows: ([string, number] | [string, number, string])[]; unit: string }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <section>
      <h2 className="font-display text-xl font-black uppercase">{title}</h2>
      {rows.length ? (
        <ol className="mt-3 grid gap-2">
          {rows.map(([name, n, text]) => (
            <li key={name}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">{name}</span>
                <span className="shrink-0 tabular-nums text-muted">
                  {text ?? `${n} ${unit}`}
                </span>
              </div>
              <div className="mt-1 h-1.5 bg-line">
                <div className="h-full bg-gold" style={{ width: `${(n / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-3 text-sm text-muted">Sin datos todavía.</p>
      )}
    </section>
  );
}
