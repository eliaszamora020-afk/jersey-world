const items = [
  { title: "Envíos a todo Honduras", text: "Tegucigalpa y San Pedro Sula en 24–48 h. Resto del país en 2–4 días." },
  { title: "Cambios de talla", text: "Si no te queda, la cambiamos dentro de 7 días con etiqueta puesta." },
  { title: "Paga como quieras", text: "Transferencia, depósito o pago contra entrega en ciudades principales." },
  { title: "Atención por WhatsApp", text: "Te ayudamos con la talla y el pedido de lunes a sábado." },
];

export function TrustStrip() {
  return (
    <section id="envios" aria-labelledby="envios-titulo" className="border-y border-line bg-ink-2">
      <h2 id="envios-titulo" className="sr-only">
        Envíos, cambios y pagos
      </h2>
      <ul className="mx-auto grid max-w-[1400px] gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.title} className="bg-ink-2 px-6 py-8 md:px-10">
            <p className="font-display text-xl font-extrabold uppercase tracking-wide text-chalk">{item.title}</p>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
