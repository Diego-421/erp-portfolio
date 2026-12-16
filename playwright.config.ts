import { defineConfig, devices } from "@playwright/test";

const PUERTO = 3100;

// Todo apunta a una base de datos de pruebas y a una carpeta de compilación propia
const entorno = {
  DATABASE_URL: "postgresql://erp:erp@localhost:5432/erp_test",
  SESSION_SECRET: "clave-de-pruebas-e2e-de-al-menos-32-caracteres-xyz",
  MOSTRAR_CUENTAS_DEMO: "false",
  NEXT_DIST_DIR: ".next-e2e",
  MODO_DEMO: "false",
};

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  fullyParallel: false,
  workers: 1, // una sola base SQLite compartida
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    locale: "es-CO",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npm run build && npm run start -- -p ${PUERTO}`,
    url: `http://localhost:${PUERTO}/login`,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    env: entorno,
  },
});