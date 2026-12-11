import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

// Pruebas E2E contra el build de producción (npm run build antes de correrlas).
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "es-HN",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    // El pop-up de la gorra gratis ya se "vio": no tapa las demás pruebas (tiene la suya en promos.spec.ts)
    storageState: { cookies: [], origins: [{ origin: `http://localhost:${PORT}`, localStorage: [{ name: "jw-popup-gorra-gratis", value: "1" }] }] },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "android", use: { ...devices["Pixel 7"] } },
    { name: "iphone", use: { ...devices["iPhone 14"] } },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    // Base en memoria (no ensucia datos) y contraseña fija para probar el panel
    env: { LOCAL_DB: "memory", ADMIN_PASSWORD: "clave-de-pruebas" },
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
