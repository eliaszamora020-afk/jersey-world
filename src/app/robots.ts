import type { MetadataRoute } from "next";
import { store } from "@/config/store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/carrito", "/checkout", "/admin", "/api/"] },
    sitemap: `${store.url}/sitemap.xml`,
  };
}
