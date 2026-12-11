import { expect, test } from "@playwright/test";

const carousel = (page: import("@playwright/test").Page) => page.getByRole("region", { name: "Promociones" });
const active = (page: import("@playwright/test").Page) => carousel(page).locator("[data-active='true']");

test("El carrusel de promos cambia con las flechas y se puede pausar", async ({ page }) => {
  await page.goto("/");
  await expect(active(page)).toHaveAttribute("aria-label", /1 de 4: Solo en la página web/);
  await page.getByRole("button", { name: "Pausar promos" }).click();
  await expect(page.getByRole("button", { name: "Reanudar promos" })).toBeVisible();
  await page.getByRole("button", { name: "Promo siguiente" }).click();
  await expect(active(page)).toHaveAttribute("aria-label", /2 de 4: Promo 2 camisas/);
  await page.getByRole("button", { name: "Promo anterior" }).click();
  await page.getByRole("button", { name: "Promo anterior" }).click();
  await expect(active(page)).toHaveAttribute("aria-label", /4 de 4: Promo 3 más 1/);
  // Solo el banner activo se puede tocar o enfocar
  await expect(carousel(page).getByRole("link", { name: /Elegir mis 4/ })).toBeVisible();
  await expect(carousel(page).getByRole("link", { name: /Arma tu par/ })).toHaveCount(0);
});

test("Con 'reducir movimiento' el carrusel arranca en pausa", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Reanudar promos" })).toBeVisible();
});

test("Cada promo lleva al catálogo filtrado", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pausar promos" }).click();
  await page.getByRole("button", { name: "Promo siguiente" }).click();
  await carousel(page).getByRole("link", { name: /Arma tu par/ }).click();
  await expect(page).toHaveURL(/\/catalogo\?oferta=promo/);
  await expect(page.locator("main a[href='/producto/real-madrid-local-26-27']").first()).toBeVisible();
  // La home queda oculta en el DOM (Next la guarda para volver atrás al instante): solo cuenta lo visible
  await expect(page.locator("main a[href='/producto/real-madrid-local-99-00-retro']").filter({ visible: true })).toHaveCount(0);
});
