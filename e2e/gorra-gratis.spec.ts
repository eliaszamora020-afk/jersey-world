import { expect, type Page, test } from "@playwright/test";
import { openProduct, pickSize, resetStorage } from "./helpers";

// Promo Gorra gratis: con L2,000 o más (después de promos, sin envío) el cliente elige una gorra de regalo.

const PASSWORD = "clave-de-pruebas";
const SLUG = "real-madrid-local-26-27";
const cta = (page: Page) => page.locator("button:not([tabindex='-1'])").filter({ hasText: /Agregar|Ya está/ }).first();
const drawer = (page: Page) => page.locator("dialog[aria-labelledby='carrito-titulo']");

async function addShirt(page: Page, size: string, pro = false) {
  await openProduct(page, SLUG);
  if (pro) await page.locator("label:has(input[name='version'][value='pro'])").click();
  await pickSize(page, size);
  await cta(page).click();
  await expect(drawer(page)).toBeVisible();
}

test.describe("Pop-up", () => {
  // Cliente nuevo: sin la marca de "ya lo vio" que traen las demás pruebas
  test.use({ storageState: { cookies: [], origins: [] } });

  test("Sale una vez al entrar, se cierra y no vuelve a salir", async ({ page }) => {
    await page.goto("/");
    const popup = page.getByRole("dialog", { name: "Promoción: gorra gratis" });
    await expect(popup).toBeVisible({ timeout: 8000 });
    await expect(popup.getByRole("link", { name: /Comprar ahora: gorra gratis/ })).toHaveAttribute("href", "/catalogo");
    await popup.getByRole("button", { name: "Cerrar" }).click();
    await expect(popup).toHaveCount(0);
    await page.reload();
    await page.waitForTimeout(3500);
    await expect(page.getByRole("dialog", { name: "Promoción: gorra gratis" })).toHaveCount(0);
  });
});

test("Abajo del mínimo dice cuánto le falta", async ({ page }) => {
  await resetStorage(page);
  await addShirt(page, "M");
  // 990 de 2,000
  await expect(drawer(page)).toContainText(/Te faltan L\s?1,010/);
  await expect(drawer(page).getByRole("button", { name: /elegida|Gorra/ })).toHaveCount(0);
});

test("Con L2,000 elige su gorra y va en el pedido, el mensaje y el panel", async ({ page, context }) => {
  await resetStorage(page);
  // 2 Pro Player = L2,100 con la promo de dos
  await addShirt(page, "M", true);
  await drawer(page).getByRole("button", { name: "Seguir viendo" }).click();
  await addShirt(page, "L", true);
  const picker = drawer(page).locator("#gorra-gratis");
  await expect(picker).toContainText("¡Ganaste una gorra gratis!");

  await page.goto("/checkout");
  const main = page.getByRole("main");
  await main.getByLabel("Departamento").selectOption({ index: 1 });
  await main.getByLabel("Ciudad").fill("San Pedro Sula");
  await main.getByLabel("Dirección y referencia").fill("Col. Trejo");

  // Sin elegir gorra no se manda: se le muestra el selector
  await main.getByRole("button", { name: /Enviar pedido por WhatsApp/ }).click();
  await expect(page).toHaveURL(/\/checkout$/);
  await expect(main.locator("#gorra-gratis")).toContainText("Elige la tuya");

  const first = main.locator("#gorra-gratis").getByRole("button").first();
  const capName = (await first.getAttribute("aria-label"))!;
  await first.click();
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await expect(main).toContainText(`Gorra gratis · ${capName}`);

  await context.route(/wa\.me|api\.whatsapp\.com/, (r) => r.fulfill({ body: "ok" }));
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/pedidos") && r.request().method() === "POST");
  const wa = context.waitForEvent("page");
  await main.getByRole("button", { name: /Enviar pedido por WhatsApp/ }).click();
  const message = decodeURIComponent((await wa).url());
  // El enlace va directo a api.whatsapp.com: el emoji llega entero (wa.me lo cambiaba por �)
  expect(message).toContain(`🎁 *Gorra gratis:* ${capName}`);
  expect(message).not.toContain("\uFFFD");
  const id = message.match(/JW-[2-9A-Z]{4}/)![0];
  expect((await saved).status()).toBe(204);
  await expect(page.getByRole("main")).toContainText("Gorra gratis · Talla única");

  await page.goto("/admin");
  await page.getByLabel("Contraseña").fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();
  const card = page.locator("li", { has: page.getByText(id, { exact: true }) });
  await expect(card).toContainText(`1 × ${capName}`);
  await expect(page.getByText(/de 30 pedidas/)).toBeVisible();
});

