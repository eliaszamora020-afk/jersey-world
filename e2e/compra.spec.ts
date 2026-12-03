import { expect, type Page, test } from "@playwright/test";
import { collectErrors, openProduct, pickSize, resetStorage } from "./helpers";

const SLUG = "real-madrid-local-26-27";

/** Botón principal de la ficha (no el de la barra fija de celular). */
const cta = (page: Page) => page.locator("button:not([tabindex='-1'])").filter({ hasText: /Agregar|Ya está|Agotada/ }).first();
const drawer = (page: Page) => page.locator("dialog[aria-labelledby='carrito-titulo']");

test.beforeEach(async ({ page }) => {
  await resetStorage(page);
});

test("Sin talla, el botón pide elegir talla y no agrega nada", async ({ page }) => {
  await openProduct(page, SLUG);
  await cta(page).click();
  await expect(page.locator("#talla-ayuda")).toHaveText(/Elige tu talla/);
  await expect(drawer(page)).not.toBeVisible();
});

test("Agregar al carrito abre el cajón con la línea y el total con envío", async ({ page }) => {
  const errors = collectErrors(page);
  await openProduct(page, SLUG);
  await pickSize(page, "M");
  await expect(cta(page)).toHaveText(/Agregar talla M · L\s?990/);
  await cta(page).click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page).getByRole("heading", { name: /Tu carrito \(1\)/ })).toBeVisible();
  // 990 + 85 de envío
  await expect(drawer(page).locator("footer")).toContainText(/1,075/);
  expect(errors).toEqual([]);
});

test("Pro Player cambia el precio", async ({ page }) => {
  await openProduct(page, SLUG);
  await page.locator("label:has(input[name='version'][value='pro'])").click();
  await pickSize(page, "L");
  await expect(cta(page)).toHaveText(/1,200/);
});

test("Promo 2 Fanático se aplica sola en el carrito", async ({ page }) => {
  await openProduct(page, SLUG);
  await pickSize(page, "M");
  await cta(page).click();
  await drawer(page).getByRole("button", { name: "Seguir viendo" }).click();
  await pickSize(page, "L");
  await cta(page).click();
  await expect(drawer(page)).toContainText(/Promo 2 Fanático/);
  // 1700 + 85 = 1785
  await expect(drawer(page).locator("footer")).toContainText(/1,785/);
});

test("Personalización: exige nombre o número, limpia el texto y suma L200", async ({ page }) => {
  await openProduct(page, SLUG);
  await pickSize(page, "M");
  await page.getByText("Personalizar con nombre y número").click();
  await cta(page).click();
  await expect(page.locator("#dorsal-ayuda")).toHaveText(/Escribe un nombre o un número/);

  await page.locator("#dorsal-nombre").fill("pérez123!!");
  await expect(page.locator("#dorsal-nombre")).toHaveValue("PÉREZ");
  // Se escribe tecla por tecla como en el celular
  await page.locator("#dorsal-numero").pressSequentially("07");
  await expect(page.locator("#dorsal-numero")).toHaveValue("7");
  await expect(cta(page)).toHaveText(/1,190/);
  await cta(page).click();
  await expect(drawer(page)).toContainText("PÉREZ");
});

test("Edición exclusiva no se puede personalizar", async ({ page }) => {
  await openProduct(page, "argentina-edicion-10");
  await expect(page.getByText("Edición exclusiva")).toBeVisible();
  await expect(page.getByText("Personalizar con nombre y número")).toHaveCount(0);
});

test("No deja agregar más unidades que el stock", async ({ page }) => {
  // Argentina Edición 10: talla S tiene 1 sola unidad
  await openProduct(page, "argentina-edicion-10");
  await pickSize(page, "S");
  await cta(page).click();
  await drawer(page).getByRole("button", { name: "Seguir viendo" }).click();
  await expect(cta(page)).toHaveText(/Ya está en tu carrito/);
  await cta(page).click();
  await expect(drawer(page).getByRole("heading", { name: /Tu carrito \(1\)/ })).toBeVisible();
});

test("El carrito se mantiene al recargar", async ({ page }) => {
  await openProduct(page, SLUG);
  await pickSize(page, "M");
  await cta(page).click();
  await page.goto("/carrito");
  await expect(page.getByRole("main")).toContainText("Real Madrid");
  await page.reload();
  await expect(page.getByRole("main")).toContainText("Real Madrid");
});

test("Checkout: envío sin dirección marca los campos; con dirección abre WhatsApp y confirma", async ({ page, context }) => {
  await openProduct(page, SLUG);
  await pickSize(page, "M");
  await cta(page).click();
  await page.goto("/checkout");

  const send = page.getByRole("button", { name: /Enviar pedido por WhatsApp/ });
  await send.click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(/Completa dónde te lo entregamos/);

  await page.getByRole("main").getByLabel("Departamento").selectOption({ index: 1 });
  await page.getByRole("main").getByLabel("Ciudad").fill("San Pedro Sula");
  await page.getByRole("main").getByLabel("Dirección y referencia").fill("Col. Trejo, casa 5");

  // window.open va a wa.me: se intercepta para no salir a internet
  await context.route(/wa\.me|api\.whatsapp\.com/, (r) => r.fulfill({ body: "ok" }));
  const popup = context.waitForEvent("page");
  await send.click();
  const wa = await popup;
  const url = decodeURIComponent(wa.url());
  expect(url).toMatch(/wa\.me|whatsapp/);
  expect(url).toContain("Real Madrid");
  expect(url).toContain("San Pedro Sula");
  await expect(page).toHaveURL(/\/checkout\/confirmado/);
});

test("Pickup no pide dirección y no cobra envío", async ({ page }) => {
  await openProduct(page, SLUG);
  await pickSize(page, "M");
  await cta(page).click();
  await drawer(page).getByText("Pickup en San Pedro Sula").click();
  await expect(drawer(page).getByLabel("Ciudad")).toHaveCount(0);
  await expect(drawer(page).locator("footer")).toContainText(/L\s?990/);
});

test("Carrito vacío en checkout ofrece ir al catálogo", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page.getByText("Tu carrito está vacío.")).toBeVisible();
});

test("3 más 1 gratis: con 4 camisas nuevas la más barata sale gratis (y gana a la promo de 2)", async ({ page }) => {
  await openProduct(page, SLUG);
  await pickSize(page, "M");
  await cta(page).click();
  const more = drawer(page).getByRole("button", { name: /^Una más de/ });
  await more.click();
  await more.click();
  // 3 Fanático: todavía gana la promo de 2 (2970 − 280 = 2690 + 85)
  await expect(drawer(page)).toContainText(/Promo 2 Fanático/);
  await expect(drawer(page).locator("footer")).toContainText(/2,775/);
  await more.click();
  // 4 Fanático: 3 más 1 gratis (3960 − 990 = 2970 + 85) le gana a 2 pares (3400 + 85)
  await expect(drawer(page)).toContainText(/3 más 1 gratis/);
  await expect(drawer(page)).not.toContainText(/Promo 2 Fanático/);
  await expect(drawer(page).locator("footer")).toContainText(/3,055/);
});
