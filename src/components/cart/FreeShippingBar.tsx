import { SHIPPING } from "@/config/shipping";
import { formatPrice } from "@/lib/format";

/** "Te faltan L X para envío gratis", con barra de progreso. */
export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const missing = SHIPPING.freeFrom - subtotal;
  const progress = Math.min(1, subtotal / SHIPPING.freeFrom);

  return (
    <div>
      <p className="text-sm">
        {missing > 0 ? (
          <>
            Te faltan <strong className="text-gold">{formatPrice(missing)}</strong> para envío gratis
          </>
        ) : (
          <strong className="text-gold">¡Tu envío es gratis!</strong>
        )}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden>
        <div className="h-full rounded-full bg-gold transition-[width] duration-500 ease-athletic" style={{ width: `${progress * 100}%` }} />
      </div>
    </div>
  );
}
