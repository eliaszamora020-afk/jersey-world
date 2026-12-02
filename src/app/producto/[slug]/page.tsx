import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { store } from "@/config/store";
import { getProduct, priceLabel, priceOf, products, totalStock, TYPE_LABEL } from "@/data/products";

const kindOf = (category: string) => (category === "gorra" ? "Gorra" : "Camisa de fútbol");
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductMedia } from "@/components/product/ProductMedia";
import { ProductDetails } from "@/components/product/ProductDetails";
import { RelatedProducts } from "@/components/product/RelatedProducts";
import { PageTransition } from "@/components/motion/PageTransition";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const product = getProduct((await params).slug);
  if (!product) return {};
  const description = `${product.name} — ${TYPE_LABEL[product.type]} ${product.season}. ${priceLabel(product)}. Envíos a todo Honduras.`;
  return {
    title: product.name,
    description,
    alternates: { canonical: `/producto/${product.slug}` },
    openGraph: { title: product.name, description }, // imagen: opengraph-image.tsx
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

  const url = `${store.url}/producto/${product.slug}`;
  const crumbs: Crumb[] = [
    { name: "Inicio", href: "/" },
    { name: "Catálogo", href: "/catalogo" },
    { name: product.name, href: `/producto/${product.slug}` },
  ];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: product.name,
        image: [product.images.front, product.images.back].filter(Boolean).map((src) => `${store.url}${src}`),
        category: `${kindOf(product.category)} · ${TYPE_LABEL[product.type].toLowerCase()}`,
        brand: { "@type": "Brand", name: store.name },
        offers: product.versions
          ? {
              "@type": "AggregateOffer",
              priceCurrency: store.currency,
              lowPrice: Math.min(...product.versions.map((v) => priceOf(product, v))),
              highPrice: Math.max(...product.versions.map((v) => priceOf(product, v))),
              offerCount: product.versions.length,
              availability: totalStock(product) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              url,
            }
          : {
              "@type": "Offer",
              priceCurrency: store.currency,
              price: product.price,
              availability: totalStock(product) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
              url,
            },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${store.url}${c.href}` })),
      },
    ],
  };

  const views = [
    { src: product.images.front, alt: `${product.name}, vista frontal`, label: "Frente" },
    ...(product.images.back ? [{ src: product.images.back, alt: `${product.name}, vista de espalda`, label: "Espalda" }] : []),
    ...(product.images.extra ?? []).map((v) => ({ src: v.src, alt: `${product.name}, ${v.label}`, label: v.label })),
  ];

  return (
    <PageTransition>
      <article className="mx-auto max-w-[1400px] px-5 pb-16 pt-20 md:px-10 md:pt-28">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Breadcrumbs items={crumbs} />

        <div className="mt-5 grid gap-8 md:mt-8 md:grid-cols-[1.15fr_1fr] md:gap-14">
          <div className="-mx-5 md:mx-0">
            <ProductMedia product={product} views={views} versions={products.filter((p) => p.team === product.team && p.category === product.category)} />
          </div>

          <div>
            <p className="animate-rise font-display text-sm font-extrabold uppercase tracking-[0.2em] text-gold [animation-delay:80ms]">
              {TYPE_LABEL[product.type]} · {product.season}
              {product.badge && <span className="ml-3 bg-gold px-1.5 py-0.5 text-ink">{product.badge}</span>}
            </p>
            <h1 className="animate-rise mt-2 font-display text-[clamp(2.75rem,10vw,5rem)] font-black uppercase leading-[0.88] [animation-delay:140ms]">
              {product.name}
            </h1>
            <p className="animate-rise mt-4 font-display text-4xl font-extrabold [animation-delay:200ms]">{priceLabel(product)}</p>
            {/* BuyBox sin animación de entrada: su barra fija no debe quedar dentro de un elemento transformado */}
            <BuyBox product={product} />
            <div className="animate-rise [animation-delay:300ms]">
              <ProductDetails product={product} />
            </div>
          </div>
        </div>
      </article>

      <RelatedProducts product={product} />
    </PageTransition>
  );
}
