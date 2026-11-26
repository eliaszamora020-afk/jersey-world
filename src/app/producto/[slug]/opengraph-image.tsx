import { notFound } from "next/navigation";
import { getProduct, products } from "@/data/products";
import { OG_SIZE, OG_TYPE, productOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = "Camisa de fútbol en Jersey World";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  return productOgImage(product);
}
