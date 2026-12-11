import { VERSIONS } from "./products";
import { CUSTOM_PRICE } from "@/lib/customization";
import { formatPrice } from "@/lib/format";
import { GIFT_CAP } from "@/lib/giftCap";

// Promos del carrusel de la home. Cada una es un banner diseñado (1920×720) con el texto ya
// puesto en la imagen; aquí va el mismo texto para lectores de pantalla y buscadores.
// Si cambia un precio, hay que cambiar también el banner (el texto de la imagen no se actualiza solo).

export type Promo = {
  id: string;
  kicker: string;
  title: string;
  text: string;
  cta: { label: string; href: string };
  /** Banner en public/images/promos. */
  banner: string;
};

const { fanatico, pro } = VERSIONS;

export const PROMOS: Promo[] = [
  {
    id: "gorra-gratis",
    kicker: "Solo en la página web",
    title: "Gorra gratis",
    text: `Para los primeros ${GIFT_CAP.limit} compradores con compras de ${formatPrice(GIFT_CAP.minimum)} en adelante.`,
    cta: { label: "Comprar ahora", href: "/catalogo" },
    banner: "/images/promos/gorra-gratis.jpg",
  },
  {
    id: "promo-2",
    kicker: "Promo 2 camisas",
    title: `2 ${fanatico.label} ${formatPrice(fanatico.pairPrice)}`,
    text: `O 2 ${pro.label} por ${formatPrice(pro.pairPrice)}. El descuento se aplica solo en el carrito.`,
    cta: { label: "Arma tu par", href: "/catalogo?oferta=promo" },
    banner: "/images/promos/promo-2.jpg",
  },
  {
    id: "personaliza",
    kicker: "Personalizado",
    title: "Entrega inmediata",
    text: `Tu camisa con nombre y número, lista para llevar. Solo +${formatPrice(CUSTOM_PRICE)}.`,
    cta: { label: "Personalizar la mía", href: "/catalogo?oferta=personalizable" },
    banner: "/images/promos/personaliza.jpg",
  },
  {
    id: "3-mas-1",
    kicker: "Promo 3 más 1",
    title: "Lleva 4, paga 3",
    text: `La más barata te sale gratis. Mezcla ${fanatico.label} y ${pro.label} como quieras.`,
    cta: { label: "Elegir mis 4", href: "/catalogo?oferta=promo" },
    banner: "/images/promos/3-mas-1.jpg",
  },
];
