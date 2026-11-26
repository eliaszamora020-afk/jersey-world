import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { store } from "@/config/store";
import { getProduct, products, totalStock, TYPE_LABEL } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { SizePicker } from "@/components/SizePicker";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  const description = `${product.name} — ${TYPE_LABEL[product.type]} ${product.season}. ${formatPrice(product.price)}. Envíos a todo Honduras.`;
  return {
    title: product.name,
    description,
    openGraph: { title: product.name, description, images: [{ url: product.images.front, alt: product.name }] },
  };
}

export default function ProductoPage({ params }: PageProps<"/producto/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <ProductDetail params={params} />
    </Suspense>
  );
}

async function ProductDetail({ params }: { params: PageProps<"/producto/[slug]">["params"] }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();

  const stock = totalStock(product);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: [product.images.front, product.images.back].filter(Boolean).map((src) => `${store.url}${src}`),
    category: `Camisa de fútbol ${TYPE_LABEL[product.type].toLowerCase()}`,
    brand: { "@type": "Brand", name: store.name },
    offers: {
      "@type": "Offer",
      priceCurrency: store.currency,
      price: product.price,
      availability: stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${store.url}/producto/${product.slug}`,
    },
  };

  const views = [
    { src: product.images.front, alt: `${product.name}, vista frontal` },
    ...(product.images.back ? [{ src: product.images.back, alt: `${product.name}, vista de espalda` }] : []),
  ];

  return (
    <article className="mx-auto grid max-w-[1400px] gap-10 px-5 pb-24 pt-24 md:grid-cols-[1.2fr_1fr] md:gap-16 md:px-10 md:pt-32">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Galería de fotos. El visor 3D con personalización llega en su etapa. */}
      <div className="grid gap-4">
        {views.map((v, i) => (
          <div
            key={v.src}
            className="relative aspect-[4/5] bg-ink-2"
            style={{ backgroundImage: `radial-gradient(60% 50% at 50% 45%, ${product.color}40, transparent 70%)` }}
          >
            <Image src={v.src} alt={v.alt} fill preload={i === 0} sizes="(min-width: 768px) 55vw, 100vw" className="object-contain p-8" />
          </div>
        ))}
      </div>

      <div className="md:sticky md:top-32 md:self-start">
        <p className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-gold">
          {TYPE_LABEL[product.type]} · {product.season}
        </p>
        <h1 className="mt-2 font-display text-5xl font-black uppercase leading-[0.9] md:text-7xl">{product.name}</h1>
        <p className="mt-5 font-display text-4xl font-extrabold">{formatPrice(product.price)}</p>
        <SizePicker product={product} />
      </div>
    </article>
  );
}
