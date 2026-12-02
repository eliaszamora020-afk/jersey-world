import { expect, test } from "@playwright/test";

const count = (text: string | null) => Number(text?.match(/\d+/)?.[0]);
const resultCount = (page: import("@playwright/test").Page) => page.locator("p[aria-live='polite']").first();

test("Filtro desde la URL: solo gorras", async ({ page }) => {
  await page.goto("/catalogo?categoria=gorra");
  await expect(resultCount(page)).toContainText(/gorras?/);
  const hrefs = await page.locator("main ul a[href^='/producto/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  expect(hrefs.length).toBeGreaterThan(0);
});

test("Filtro inválido en la URL se ignora", async ({ page }) => {
  await page.goto("/catalogo");
  const all = count(await resultCount(page).textContent());
  await page.goto("/catalogo?equipo=no-existe&orden=raro");
  expect(count(await resultCount(page).textContent())).toBe(all);
});

test("Ordenar por precio de menor a mayor", async ({ page }) => {
  await page.goto("/catalogo?orden=precio-asc");
  // Mientras llegan los filtros de la URL se ve el catálogo completo: se espera al ordenado
  await page.waitForLoadState("networkidle");
  const prices = await page
    .locator("main a[href^='/producto/'] p.shrink-0")
    .evaluateAll((ps) => ps.map((p) => Number((p.textContent?.match(/L\s?([\d,]+)/)?.[1] ?? "0").replace(/,/g, ""))));
  const sorted = [...prices].sort((a, b) => a - b);
  expect(prices).toEqual(sorted);
});

test("Filtrar en celular desde el panel y limpiar", async ({ page }, info) => {
  test.skip(info.project.name === "desktop", "El panel de filtros es solo de celular");
  await page.goto("/catalogo");
  const all = count(await resultCount(page).textContent());
  await page.getByRole("button", { name: /^Filtrar/ }).click();
  const sheet = page.locator("dialog[open]");
  await expect(sheet).toBeVisible();
  await sheet.getByText("Gorras", { exact: false }).first().click();
  await sheet.getByRole("button", { name: /^Ver \d+/ }).click();
  await expect(sheet).toBeHidden();
  const filtered = count(await resultCount(page).textContent());
  expect(filtered).toBeLessThan(all);
  await expect(page).toHaveURL(/categoria=gorra/);
});

test("Filtrar en desktop desde la barra lateral", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "La barra lateral es de desktop");
  await page.goto("/catalogo");
  const all = count(await resultCount(page).textContent());
  await page.getByRole("complementary", { name: "Filtros" }).getByText("Gorras").first().click();
  await expect(page).toHaveURL(/categoria=gorra/);
  expect(count(await resultCount(page).textContent())).toBeLessThan(all);
});

test("Tarjeta del catálogo lleva a la ficha", async ({ page }) => {
  await page.goto("/catalogo");
  const first = page.locator("main ul a[href^='/producto/']").first();
  const href = await first.getAttribute("href");
  await first.click();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
