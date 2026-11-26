import type { MetadataRoute } from "next";
import { store } from "@/config/store";
import { products } from "@/data/products";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: store.url, changeFrequency: "weekly", priority: 1 },
    { url: `${store.url}/catalogo`, changeFrequency: "weekly", priority: 0.9 },
    ...products.map((p) => ({ url: `${store.url}/producto/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
