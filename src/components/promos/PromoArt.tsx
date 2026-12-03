import Image from "next/image";
import type { Promo } from "@/data/promos";

/** Posición y giro de cada camisa según la composición (en % del área de las fotos). */
const LAYOUT: Record<Promo["art"], string[]> = {
  par: ["left-[4%] top-[6%] w-[58%] -rotate-[9deg]", "right-[2%] top-[14%] w-[58%] rotate-[8deg]"],
  // Sin translate-x: la entrada animada usa la propiedad `translate` y lo pisaría
  dorsal: ["left-[36%] top-[4%] w-[58%] rotate-[3deg]"],
  abanico: [
    "left-[0%] top-[18%] w-[40%] -rotate-[16deg]",
    "left-[19%] top-[8%] w-[40%] -rotate-[6deg]",
    "left-[39%] top-[8%] w-[40%] rotate-[5deg]",
    "left-[58%] top-[18%] w-[40%] rotate-[15deg]",
  ],
};

/** Las fotos de la promo, recortadas y cruzadas como en una vitrina. */
export function PromoArt({ promo, first }: { promo: Promo; first: boolean }) {
  return (
    <div className="promo-art relative h-full w-full">
      {promo.art === "dorsal" && (
        <span aria-hidden className="promo-ghost absolute inset-y-0 left-0 flex items-center font-display font-black leading-none">
          10
        </span>
      )}
      {promo.shirts.map((s, i) => (
        <div key={s.src + i} className={`promo-shirt absolute aspect-[4/5] ${LAYOUT[promo.art][i]}`} style={{ "--i": i } as React.CSSProperties}>
          <Image
            src={s.src}
            alt={s.alt}
            fill
            sizes="(min-width: 768px) 30vw, 50vw"
            // El primer banner es lo primero que se ve en la home: se pide ya
            preload={first}
            loading={first ? "eager" : "lazy"}
            className="object-contain drop-shadow-[0_24px_30px_rgb(0_0_0/0.55)]"
          />
        </div>
      ))}
      <span
        className={`promo-badge absolute grid size-24 place-items-center rounded-full bg-gold p-3 text-center font-display text-lg font-black uppercase leading-[0.95] text-ink md:size-28 md:text-xl ${
          promo.art === "par" ? "bottom-[8%] right-[6%]" : "right-[3%] top-[2%]"
        }`}
      >
        {promo.badge}
      </span>
    </div>
  );
}
