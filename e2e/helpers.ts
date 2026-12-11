import { expect, type Page } from "@playwright/test";

/** Junta errores de JS y de consola de la página para revisarlos al final de la prueba. */
export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console: ${m.text()}`);
  });
  return errors;
}

/** Elementos que se salen del ancho de la pantalla (causan scroll horizontal). */
export async function horizontalOverflow(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const scroll = document.documentElement.scrollWidth;
    const offenders: string[] = [];
    if (scroll > vw) {
      for (const el of document.querySelectorAll<HTMLElement>("body *")) {
        const r = el.getBoundingClientRect();
        if (r.width && r.right > vw + 1 && getComputedStyle(el).position !== "fixed") {
          const id = el.id ? `#${el.id}` : "";
          const cls = typeof el.className === "string" ? `.${el.className.trim().split(/\s+/).slice(0, 3).join(".")}` : "";
          offenders.push(`${el.tagName.toLowerCase()}${id}${cls} (right=${Math.round(r.right)})`);
          if (offenders.length >= 5) break;
        }
      }
    }
    return { vw, scroll, offenders };
  });
}

/** Vacía el carrito y el checkout guardados. */
export async function resetStorage(page: Page) {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("jw-popup-gorra-gratis", "1");
  });
}

/** Abre la ficha y espera a que el botón de compra esté listo. */
export async function openProduct(page: Page, slug: string) {
  await page.goto(`/producto/${slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
}

/** Elige una talla de la ficha (los radios están ocultos visualmente: se hace clic en la etiqueta). */
export async function pickSize(page: Page, size: string) {
  await page.locator(`label:has(input[name="talla"][value="${size}"])`).click();
}

export const mainCta = (page: Page) => page.locator("button:not([tabindex='-1'])", { hasText: /^(Agregar|Ya está)/ }).first();
