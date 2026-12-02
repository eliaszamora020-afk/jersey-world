import { POLICIES } from "@/data/policies";

export function TrustStrip() {
  return (
    <section id="envios" aria-labelledby="envios-titulo" className="border-y border-line bg-ink-2">
      <h2 id="envios-titulo" className="sr-only">
        Envíos, pickup y promociones
      </h2>
      <ul className="mx-auto grid max-w-[1400px] gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        {POLICIES.map((item) => (
          <li key={item.id} data-reveal="item" className="bg-ink-2 px-6 py-8 md:px-10">
            <p className="font-display text-xl font-extrabold uppercase tracking-wide text-chalk">{item.title}</p>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{item.short}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
