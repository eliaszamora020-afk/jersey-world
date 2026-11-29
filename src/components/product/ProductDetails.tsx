import { type Product, TYPE_LABEL } from "@/data/products";
import { POLICIES } from "@/data/policies";

/** Acordeón con los datos de la camisa y las políticas de la tienda. */
export function ProductDetails({ product }: { product: Product }) {
  const facts = [
    ["Equipo", product.team],
    [product.category === "gorra" ? "Categoría" : "Liga", product.league],
    ["Temporada", product.season],
    ["Tipo", TYPE_LABEL[product.type]],
    ...(product.fit ? [["Modelo", product.fit]] : []),
  ];
  const sections = [
    {
      id: "detalles",
      title: product.category === "gorra" ? "Detalles de la gorra" : "Detalles de la camisa",
      body: (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
          {facts.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="text-muted">{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    ...POLICIES.filter((p) => p.id !== "atencion").map((p) => ({ id: p.id, title: p.title, body: <p>{p.detail}</p> })),
  ];

  return (
    <div className="mt-10 border-t border-line">
      {sections.map((s, i) => (
        <details key={s.id} open={i === 0} className="group border-b border-line">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 font-display text-base font-extrabold uppercase tracking-[0.12em] [&::-webkit-details-marker]:hidden">
            {s.title}
            <span aria-hidden className="text-xl text-muted transition-transform duration-200 group-open:rotate-45">+</span>
          </summary>
          <div className="pb-5 text-[0.95rem] leading-relaxed text-chalk/85">{s.body}</div>
        </details>
      ))}
    </div>
  );
}
