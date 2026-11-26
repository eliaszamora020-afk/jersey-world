import { store } from "@/config/store";
import { products } from "@/data/products";
import { OG_SIZE, OG_TYPE, storeOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = `${store.name}: ${store.tagline}`;

export default function Image() {
  return storeOgImage(products.slice(0, 3));
}
