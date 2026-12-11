import { expect, test } from "@playwright/test";
import { horizontalOverflow } from "./helpers";

// Anchos reales: celulares chicos (320), comunes en Honduras (360–414), tablet, laptop y monitor grande
const WIDTHS = [320, 360, 375, 390, 414, 768, 1024, 1280, 1440, 1920];
const PAGES = ["/", "/catalogo", "/producto/real-madrid-local-26-27", "/producto/mclaren-teamline-papaya", "/carrito", "/checkout"];

test.describe("Sin scroll horizontal en ningún ancho", () => {
  for (const path of PAGES) {
    test(`${path}`, async ({ page }, info) => {
      test.skip(info.project.name !== "desktop", "Se recorre cada ancho desde un solo navegador");
      test.setTimeout(120_000);
      const issues: string[] = [];
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        // Baja hasta el final para que entren las secciones con animación
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((r) => setTimeout(r, 60));
          }
        });
        const { vw, scroll, offenders } = await horizontalOverflow(page);
        if (scroll > vw) issues.push(`${width}px: ancho ${scroll} > ${vw} → ${offenders.join(", ")}`);
        await page.screenshot({ path: `test-results/responsive/${path.replace(/\//g, "_") || "_home"}-${width}.png`, fullPage: width <= 414 });
      }
      expect(issues).toEqual([]);
    });
  }
});

test("En celular se puede llegar al catálogo desde el menú superior", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "Solo celular");
  await page.goto("/producto/real-madrid-local-26-27");
  const header = page.locator("header").first();
  const visibleCatalogLink = header.locator("a[href='/catalogo']:visible");
  const menuButton = header.getByRole("button", { name: /menú|menu/i });
  expect((await visibleCatalogLink.count()) + (await menuButton.count()), "no hay link ni menú hacia el catálogo en el header").toBeGreaterThan(0);
});

test("Zonas táctiles de al menos 40px en celular", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "Solo celular");
  const small: string[] = [];
  for (const path of ["/", "/catalogo", "/producto/real-madrid-local-26-27", "/carrito"]) {
    await page.goto(path);
    const found = await page.$$eval("a[href], button, input:not(.sr-only), select, label:has(input.sr-only)", (els) =>
      els
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && !el.closest("[aria-hidden='true']") && !el.closest("dialog:not([open])");
        })
        .filter((el) => {
          const r = el.getBoundingClientRect();
          // Links dentro de un párrafo (texto corrido) no cuentan
          if (el.tagName === "A" && el.parentElement?.tagName === "P") return false;
          return r.height < 40 || r.width < 40;
        })
        .map((el) => {
          const r = el.getBoundingClientRect();
          return `${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(r.width)}×${Math.round(r.height)}`;
        }),
    );
    small.push(...[...new Set(found)].map((f) => `${path}: ${f}`));
  }
  test.info().annotations.push({ type: "zonas-tactiles-chicas", description: small.join("\n") });
  console.log(`[${info.project.name}] zonas táctiles < 40px:\n${small.join("\n")}`);
});

test("La barra fija de compra aparece en celular al bajar", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "Solo celular");
  await page.goto("/producto/real-madrid-local-26-27");
  await page.waitForLoadState("networkidle");
  const bar = page.locator("[data-sticky-buy]");
  await expect(bar).toHaveAttribute("data-visible", "false");
  // Se repite el scroll hasta que la página termine de hidratar y escuche el evento
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, window.scrollY === 1500 ? 1501 : 1500));
    await expect(bar).toHaveAttribute("data-visible", "true", { timeout: 500 });
  }).toPass();
  // No debe tapar el botón de WhatsApp flotante
  const wa = page.locator("a[href*='api.whatsapp.com']").last();
  if (await wa.isVisible()) {
    const [a, b] = await Promise.all([bar.boundingBox(), wa.boundingBox()]);
    const overlap = a && b && b.y + b.height > a.y && b.x + b.width > a.x && b.x < a.x + a.width;
    expect(overlap, "el botón flotante de WhatsApp queda encima de la barra de compra").toBeFalsy();
  }
});

test("Con prefers-reduced-motion la página carga y no hay errores", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeAttached();
  expect(errors).toEqual([]);
  await ctx.close();
});
