import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { store } from "@/config/store";
import { type Product, TYPE_LABEL } from "@/data/products";
import { formatPrice } from "./format";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/jpeg";

/**
 * next/og solo genera PNG (400–500 KB con fotos). WhatsApp a veces no muestra
 * vistas previas pesadas, así que se entrega en JPG (~60–90 KB).
 */
async function asJpeg(image: ImageResponse) {
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer()))
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": OG_TYPE, "Cache-Control": "public, max-age=31536000, immutable" },
  });
}

/** PNG de la camisa o gorra (assets/og, generado con scripts/build-og-assets.py) como data URL. */
async function jerseyPng(product: Product) {
  const file = product.images.front.split("/").pop()!.replace(/\.webp$/, ".png");
  const data = await readFile(join(process.cwd(), "assets/og", file));
  return `data:image/png;base64,${data.toString("base64")}`;
}

const GOLD = "#f3c13a";

/** Vista previa al compartir (WhatsApp, Facebook): camisa, nombre, tipo y precio. */
export async function productOgImage(product: Product) {
  const src = await jerseyPng(product);
  return asJpeg(new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: `radial-gradient(circle at 30% 50%, ${product.color}55, #0b0a09 62%)`,
          backgroundColor: "#0b0a09",
          color: "#f4efe6",
          padding: "40px 64px",
          alignItems: "center",
        }}
      >
        {product.category === "gorra" ? (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo acepta <img>
          <img src={src} width={560} alt="" style={{ marginRight: 48 }} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo acepta <img>
          <img src={src} height={540} alt="" style={{ marginRight: 48 }} />
        )}
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontSize: 30, color: GOLD, letterSpacing: 6, textTransform: "uppercase", fontWeight: 700 }}>
            {`${TYPE_LABEL[product.type]} · ${product.season}`}
          </div>
          <div style={{ fontSize: 76, fontWeight: 900, lineHeight: 1, marginTop: 12, textTransform: "uppercase" }}>{product.name}</div>
          <div style={{ fontSize: 64, fontWeight: 900, marginTop: 28 }}>{formatPrice(product.price)}</div>
          <div style={{ fontSize: 28, marginTop: 36, color: "#a39a8e" }}>Envíos a todo Honduras · Pedidos por WhatsApp</div>
          <div style={{ fontSize: 34, marginTop: 40, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase" }}>
            {store.name}
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  ));
}

/** Vista previa del sitio: tres camisas colgadas y el nombre de la tienda. */
export async function storeOgImage(featured: Product[]) {
  const srcs = await Promise.all(featured.map(jerseyPng));
  return asJpeg(new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-end",
          backgroundColor: "#0b0a09",
          backgroundImage: "radial-gradient(circle at 50% 70%, #3a2a1a, #0b0a09 70%)",
          color: "#f4efe6",
          paddingBottom: 36,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", marginBottom: 8 }}>
          {srcs.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- ImageResponse solo acepta <img>
            <img key={src} src={src} height={i === 1 ? 400 : 340} alt="" style={{ margin: "0 12px" }} />
          ))}
        </div>
        <div style={{ fontSize: 92, fontWeight: 900, letterSpacing: 2, textTransform: "uppercase", lineHeight: 1 }}>{store.name}</div>
        <div style={{ fontSize: 30, color: GOLD, marginTop: 10, letterSpacing: 4, textTransform: "uppercase", fontWeight: 700 }}>
          {store.tagline}
        </div>
      </div>
    ),
    OG_SIZE,
  ));
}
