import { expect, test } from "@playwright/test";
import { collectErrors } from "./helpers";

const PAGES = ["/", "/catalogo", "/carrito", "/checkout", "/checkout/confirmado"];

test.describe("Páginas principales", () => {
  for (const path of PAGES) {
    test(`${path} carga sin errores`, async ({ page }) => {
      const errors = collectErrors(page);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1").first(), "la página no tiene h1").toBeAttached();
      await page.waitForLoadState("networkidle");
      expect(errors).toEqual([]);
    });
  }
});

test("Todas las fichas del sitemap cargan, con título, JSON-LD y Open Graph", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "Una sola pasada basta para revisar todas las fichas");
  test.setTimeout(180_000);
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>[^<]*(\/producto\/[^<]+)<\/loc>/g)].map((m) => m[1]);
  expect(urls.length).toBeGreaterThan(10);

  const problems: string[] = [];
  for (const url of urls) {
    const errors = collectErrors(page);
    const res = await page.goto(url);
    if (res?.status() !== 200) problems.push(`${url}: status ${res?.status()}`);
    const h1 = await page.locator("h1").first().textContent();
    if (!h1?.trim()) problems.push(`${url}: sin h1`);
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent();
    if (!ld?.includes('"Product"')) problems.push(`${url}: sin JSON-LD Product`);
    if (!(await page.locator('meta[property="og:image"]').count())) problems.push(`${url}: sin og:image`);
    const brokenImgs = await page.$$eval("img", (imgs) =>
      imgs.filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== "lazy").map((i) => i.src),
    );
    if (brokenImgs.length) problems.push(`${url}: imágenes rotas ${brokenImgs.join(", ")}`);
    if (errors.length) problems.push(`${url}: ${errors.join(" | ")}`);
  }
  expect(problems).toEqual([]);
});

test("Producto inexistente da 404", async ({ page }) => {
  const res = await page.goto("/producto/no-existe-esta-camisa");
  expect(res?.status()).toBe(404);
});

test("Slug viejo redirige al nuevo (links compartidos por WhatsApp)", async ({ page }) => {
  await page.goto("/producto/merengue-local-24-25");
  await expect(page).toHaveURL(/\/producto\/real-madrid-local-26-27$/);
});

test("Todas las imágenes tienen texto alt", async ({ page }) => {
  for (const path of ["/", "/catalogo", "/producto/real-madrid-local-26-27"]) {
    await page.goto(path);
    const missing = await page.$$eval("img:not([alt])", (imgs) => imgs.map((i) => i.getAttribute("src")));
    expect(missing, `imágenes sin alt en ${path}`).toEqual([]);
  }
});

test("Botones y links tienen nombre accesible", async ({ page }) => {
  for (const path of ["/", "/catalogo", "/producto/real-madrid-local-26-27"]) {
    await page.goto(path);
    const unnamed = await page.$$eval("a[href], button", (els) =>
      els
        .filter((el) => !(el.closest("[aria-hidden='true']") || el.closest("[hidden]")))
        .filter((el) => !(el.textContent?.trim() || el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || el.querySelector("img[alt]:not([alt=''])")))
        .map((el) => el.outerHTML.slice(0, 120)),
    );
    expect(unnamed, `sin nombre accesible en ${path}`).toEqual([]);
  }
});
