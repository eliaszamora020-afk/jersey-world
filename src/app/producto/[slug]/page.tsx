import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { store } from "@/config/store";
import { getProduct, products, totalStock, TYPE_LABEL } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { Breadcrumbs, type Crumb } from "@/components/Breadcrumbs";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductMedia } from "@/components/product/ProductMedia";
import { ProductDetails } from "@/components/product/ProductDetails";
import { RelatedProducts } from "@/components/product/RelatedProducts";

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
    alternates: { canonical: `/producto/${product.slug}` },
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
        category: `Camisa de fútbol ${TYPE_LABEL[product.type].toLowerCase()}`,
        brand: { "@type": "Brand", name: store.name },
        offers: {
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
  ];

  return (
    <>
      <article className="mx-auto max-w-[1400px] px-5 pb-16 pt-20 md:px-10 md:pt-28">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Breadcrumbs items={crumbs} />

        <div className="mt-5 grid gap-8 md:mt-8 md:grid-cols-[1.15fr_1fr] md:gap-14">
          <div className="-mx-5 md:mx-0">
            <ProductMedia product={product} views={views} versions={products.filter((p) => p.team === product.team)} />
          </div>

          <div>
            <p className="font-display text-sm font-extrabold uppercase tracking-[0.2em] text-gold">
              {TYPE_LABEL[product.type]} · {product.season}
              {product.badge && <span className="ml-3 bg-gold px-1.5 py-0.5 text-ink">{product.badge}</span>}
            </p>
            <h1 className="mt-2 font-display text-[clamp(2.75rem,10vw,5rem)] font-black uppercase leading-[0.88]">{product.name}</h1>
            <p className="mt-4 font-display text-4xl font-extrabold">{formatPrice(product.price)}</p>
            <BuyBox product={product} />
            <ProductDetails product={product} />
          </div>
        </div>
      </article>

      <RelatedProducts product={product} />
    </>
  );
}
