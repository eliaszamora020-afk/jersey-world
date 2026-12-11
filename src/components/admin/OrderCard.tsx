import { setStatus } from "@/app/admin/actions";
import { formatPrice } from "@/lib/format";
import { lineKind, type OrderStatus, type SavedOrder } from "@/lib/sales";

const STATUS: Record<OrderStatus, { label: string; className: string }> = {
  pendiente: { label: "Por cerrar", className: "border-gold text-gold" },
  pagado: { label: "Pagado", className: "border-whatsapp bg-whatsapp text-ink" },
  cancelado: { label: "Cancelado", className: "border-line text-muted line-through" },
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("es-HN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Tegucigalpa" });

/** Un pedido con sus camisas y gorras, las promos aplicadas, la entrega y los botones para marcarlo pagado o cancelado. */
export function OrderCard({ order: o }: { order: SavedOrder }) {
  const status = STATUS[o.estado];
  const place = o.entrega === "pickup" ? `Pickup · ${o.punto_pickup}` : [o.ciudad, o.departamento].filter(Boolean).join(", ") || "Envío";

  return (
    <li className={`border border-line bg-ink-2 p-4 ${o.estado === "cancelado" ? "opacity-60" : ""}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-display text-xl font-black tracking-wide">{o.id}</p>
        <span className={`border px-2 py-0.5 text-xs font-semibold uppercase tracking-wider ${status.className}`}>{status.label}</span>
      </div>
      <p className="mt-0.5 text-xs text-muted">
        {when(o.creado)} · {place}
      </p>
      <ul className="mt-3 grid gap-1 text-sm">
        {o.lineas.map((l, i) => {
          const kind = lineKind(l);
          return (
            <li key={i} className="flex justify-between gap-3">
              <span className="min-w-0">
                <Tag>{kind.categoria === "gorra" ? "Gorra" : "Camisa"}</Tag>
                {kind.liquidacion && <Tag gold>Liquidación</Tag>}
                {l.cantidad} × {l.nombre}
                <span className="text-muted">
                  {" "}
                  · {[l.version === "pro" ? "Pro Player" : l.version === "fanatico" ? "Fanático" : null, `Talla ${l.talla}`, l.personalizacion].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span className="shrink-0 tabular-nums text-muted">{formatPrice(l.precio * l.cantidad)}</span>
            </li>
          );
        })}
        {(o.promos ?? []).map((p) => (
          <li key={p.nombre} className="flex justify-between gap-3 text-gold">
            <span className="min-w-0">
              <Tag gold>Promo</Tag>
              {p.nombre}
            </span>
            <span className="shrink-0 tabular-nums">−{formatPrice(p.monto)}</span>
          </li>
        ))}
        {o.gorra_gratis && (
          <li className="flex justify-between gap-3 text-gold">
            <span className="min-w-0">
              <Tag gold>Regalo</Tag>1 × {o.gorra_gratis}
              <span className="text-gold/70"> · Gorra gratis</span>
            </span>
            <span className="shrink-0">Gratis</span>
          </li>
        )}
      </ul>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <p className="font-display text-2xl font-extrabold tabular-nums">{formatPrice(o.total)}</p>
        <form action={setStatus} className="flex gap-2">
          <input type="hidden" name="id" value={o.id} />
          {o.estado !== "pagado" && <StatusButton value="pagado" label="Pagado" primary />}
          {o.estado !== "cancelado" && <StatusButton value="cancelado" label="Cancelar" />}
          {o.estado !== "pendiente" && <StatusButton value="pendiente" label="Deshacer" />}
        </form>
      </div>
    </li>
  );
}

function StatusButton({ value, label, primary = false }: { value: OrderStatus; label: string; primary?: boolean }) {
  return (
    <button
      type="submit"
      name="estado"
      value={value}
      className={`h-11 px-4 font-display text-sm font-black uppercase tracking-wider ${
        primary ? "bg-whatsapp text-ink" : "border border-chalk/25 text-chalk/80 hover:border-chalk/60"
      }`}
    >
      {label}
    </button>
  );
}

function Tag({ children, gold = false }: { children: React.ReactNode; gold?: boolean }) {
  return (
    <span className={`mr-1.5 inline-block border px-1.5 align-[1px] text-[10px] font-semibold uppercase tracking-wider ${gold ? "border-gold/60 text-gold" : "border-line text-muted"}`}>
      {children}
    </span>
  );
}
