import { getProduct, VERSIONS } from "./products";
import { CUSTOM_PRICE } from "@/lib/customization";
import { formatPrice } from "@/lib/format";

// Promos del carrusel de la home. Los precios salen de la tienda: si cambian, el banner cambia solo.

export type Promo = {
  id: string;
  kicker: string;
  /** Dos líneas: la segunda va en dorado. */
  title: [string, string];
  text: string;
  cta: { label: string; href: string };
  /** Sello sobre las fotos. */
  badge: string;
  /** Cómo se acomodan las fotos: dos cruzadas, una con el dorsal detrás o cuatro en abanico. */
  art: "par" | "dorsal" | "abanico";
  shirts: { src: string; alt: string }[];
};

const shirts = (...slugs: string[]) =>
  slugs.map((slug) => {
    const p = getProduct(slug);
    if (!p) throw new Error(`Promo con un producto que no existe: ${slug}`);
    return { src: p.images.front, alt: `Camisa ${p.name}` };
  });

const { fanatico, pro } = VERSIONS;

export const PROMOS: Promo[] = [
  {
    id: "promo-2",
    kicker: "Promo 2 camisas",
    title: [`2 ${fanatico.label}`, `por ${formatPrice(fanatico.pairPrice)}`],
    text: `O 2 ${pro.label} por ${formatPrice(pro.pairPrice)}. El descuento se aplica solo en el carrito.`,
    cta: { label: "Arma tu par", href: "/catalogo?oferta=promo" },
    badge: `Ahorras ${formatPrice(2 * fanatico.price - fanatico.pairPrice)}`,
    art: "par",
    shirts: shirts("real-madrid-local-26-27", "fc-barcelona-alterna-negra-26-27"),
  },
  {
    id: "personaliza",
    kicker: "Personalízala",
    title: ["Tu nombre,", "tu número"],
    text: `Estampados en la espalda por +${formatPrice(CUSTOM_PRICE)}. Mira cómo queda antes de pedirla.`,
    cta: { label: "Personalizar la mía", href: "/catalogo?oferta=personalizable" },
    badge: `+${formatPrice(CUSTOM_PRICE)}`,
    art: "dorsal",
    shirts: shirts("real-madrid-alterna-verde-26-27"),
  },
  {
    id: "3-mas-1",
    kicker: "3 más 1 gratis",
    title: ["Lleva 4,", "paga 3"],
    text: `La más barata te sale gratis. Mezcla ${fanatico.label} y ${pro.label} como quieras.`,
    cta: { label: "Elegir mis 4", href: "/catalogo?oferta=promo" },
    badge: "La 4.ª gratis",
    art: "abanico",
    shirts: shirts(
      "fc-barcelona-visita-aqua-26-27",
      "real-madrid-alterna-rosa-26-27",
      "fc-barcelona-alterna-negra-26-27",
      "real-madrid-local-26-27",
    ),
  },
];
