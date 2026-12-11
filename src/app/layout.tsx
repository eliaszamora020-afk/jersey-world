import type { Metadata, Viewport } from "next";
import { Barlow, Big_Shoulders } from "next/font/google";
import localFont from "next/font/local";
import { store } from "@/config/store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { StoreHydrator } from "@/store/hydration";
import { VisitTracker } from "@/components/VisitTracker";
import { Analytics } from "@vercel/analytics/next";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Intro } from "@/components/intro/Intro";
import { GiftPopup } from "@/components/promos/GiftPopup";
import "./globals.css";

// Títulos, precios y botones: La Liga 26/27 (befonts.com, uso comercial permitido; ver fonts/).
// Solo trae mayúsculas y le faltan "/", ",", "?" y "¿": esos caracteres los pone Big Shoulders.
// Se declara para todos los pesos para que el navegador no le invente una negrita.
const laLiga = localFont({
  src: "./fonts/la-liga-26-27.ttf",
  variable: "--font-la-liga",
  weight: "100 900",
  display: "swap",
  // Sin el respaldo automático (Arial ajustada): los caracteres que le faltan salen en Big Shoulders
  adjustFontFallback: false,
});

const display = Big_Shoulders({
  variable: "--font-big-shoulders",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

const body = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(store.url),
  title: { default: `${store.name} — ${store.tagline}`, template: `%s | ${store.name}` },
  description:
    "Camisas de fútbol y gorras de automovilismo. Envíos a todo Honduras y pedidos por WhatsApp.",
  openGraph: { siteName: store.name, locale: "es_HN", type: "website" },
};

// color-scheme en el <head>: el navegador pinta oscuro desde el primer cuadro, antes de que llegue el CSS
export const viewport: Viewport = { themeColor: "#0b0a09", colorScheme: "dark" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${laLiga.variable} ${display.variable} ${body.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <Intro />
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-gold focus:px-4 focus:py-2 focus:text-ink"
        >
          Saltar al contenido
        </a>
        <Navbar />
        <main id="contenido" className="flex-1 overflow-x-clip">
          {children}
        </main>
        <Footer />
        <WhatsAppButton />
        <CartDrawer />
        <GiftPopup />
        <StoreHydrator />
        <VisitTracker />
        {/* El script de Analytics solo existe en Vercel (fuera de ahí da 404) */}
        {process.env.VERCEL && <Analytics />}
        <SmoothScroll />
      </body>
    </html>
  );
}
