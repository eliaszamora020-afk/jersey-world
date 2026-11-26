import { whatsappLink } from "@/lib/whatsapp";
import { store } from "@/config/store";

export function EmptyResults({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-start border border-dashed border-line px-6 py-14 md:items-center md:text-center">
      <p className="font-display text-4xl font-black uppercase leading-none">Sin camisas con esos filtros</p>
      <p className="mt-3 max-w-md text-muted">
        Prueba quitando algún filtro. Y si buscas una camisa en específico, pregúntanos: muchas las conseguimos por encargo.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onClear}
          className="flex h-12 items-center bg-gold px-6 font-display text-base font-black uppercase tracking-wider text-ink hover:bg-chalk"
        >
          Ver todas
        </button>
        <a
          href={whatsappLink(`¡Hola ${store.name}! Busco una camisa que no encontré en el catálogo:`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center border border-chalk/30 px-6 font-display text-base font-extrabold uppercase tracking-wider hover:border-whatsapp hover:text-whatsapp"
        >
          Preguntar por WhatsApp
        </a>
      </div>
    </div>
  );
}
