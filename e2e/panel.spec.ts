import { expect, test } from "@playwright/test";
import { openProduct, pickSize, resetStorage } from "./helpers";

// El servidor de pruebas corre con LOCAL_DB=memory y esta contraseña (ver playwright.config.ts)
const PASSWORD = "clave-de-pruebas";

test("El panel pide contraseña y rechaza una equivocada", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Panel de ventas" })).toBeVisible();
  await page.getByLabel("Contraseña").fill("no-es-la-clave");
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.locator("#admin-error")).toHaveText("Contraseña incorrecta.");
  await expect(page.getByText("Pedidos enviados")).toHaveCount(0);
});

test("La API rechaza pedidos que no están en el catálogo", async ({ request }) => {
  const res = await request.post("/api/pedidos", {
    data: { id: "JW-ABCD", lines: [{ slug: "no-existe", size: "M", qty: 1 }], delivery: "envio" },
  });
  expect(res.status()).toBe(400);
});

test("Un pedido enviado por WhatsApp aparece en el panel y se puede marcar pagado", async ({ page, context }) => {
  await resetStorage(page);
  await openProduct(page, "real-madrid-local-26-27");
  await pickSize(page, "M");
  await page.locator("button:not([tabindex='-1'])").filter({ hasText: /Agregar/ }).first().click();
  await page.goto("/checkout");
  await page.getByRole("main").getByLabel("Departamento").selectOption({ index: 1 });
  await page.getByRole("main").getByLabel("Ciudad").fill("La Ceiba");
  await page.getByRole("main").getByLabel("Dirección y referencia").fill("Barrio El Centro");

  await context.route(/wa\.me|api\.whatsapp\.com/, (r) => r.fulfill({ body: "ok" }));
  const saved = page.waitForResponse((r) => r.url().endsWith("/api/pedidos") && r.request().method() === "POST");
  const popup = context.waitForEvent("page");
  await page.getByRole("button", { name: /Enviar pedido por WhatsApp/ }).click();
  const id = decodeURIComponent((await popup).url()).match(/JW-[2-9A-Z]{4}/)?.[0];
  expect(id).toBeTruthy();
  expect((await saved).status()).toBe(204);

  await page.goto("/admin");
  await page.getByLabel("Contraseña").fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();
  const card = page.locator("li", { has: page.getByText(id!, { exact: true }) });
  await expect(card).toContainText("Por cerrar");
  await expect(card).toContainText("La Ceiba");
  await card.getByRole("button", { name: "Pagado" }).click();
  await expect(card.getByRole("button", { name: "Deshacer" })).toBeVisible();
  await expect(card).toContainText("Pagado");
});
