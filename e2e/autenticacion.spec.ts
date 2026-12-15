import { expect, test } from "@playwright/test";
import { entrar, USUARIOS } from "./ayudas";

test.describe("Acceso y permisos", () => {
  test("sin sesión, las páginas privadas llevan al login", async ({ page }) => {
    await page.goto("/clientes");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "Bienvenido de nuevo" })).toBeVisible();
  });

  test("una contraseña incorrecta muestra un error y no deja entrar", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Correo").fill(USUARIOS.admin.correo);
    await page.getByLabel("Contraseña").fill("incorrecta123");
    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(page.getByRole("alert").filter({ hasText: "Correo o contraseña incorrectos" })).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test("el administrador entra y puede cerrar sesión", async ({ page }) => {
    await entrar(page, "admin");
    await page.getByRole("button", { name: "Cerrar sesión", exact: true }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("el vendedor no ve la administración ni entra a las finanzas", async ({ page }) => {
    await entrar(page, "vendedor");
    await expect(page.getByRole("link", { name: "Auditoría" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Finanzas" })).toHaveCount(0);

    await page.goto("/finanzas");
    await expect(page).not.toHaveURL(/finanzas/);
  });

  test("tras 5 intentos fallidos con el mismo correo, se bloquea el acceso", async ({ page }) => {
    await page.goto("/login");
    for (let i = 0; i < 5; i++) {
      await page.getByLabel("Correo").fill("bloqueo@erp.test");
      await page.getByLabel("Contraseña").fill(`mala-${i}`);
      await page.getByRole("button", { name: "Entrar" }).click();
      await expect(page.getByRole("alert").filter({ hasText: "incorrectos" })).toBeVisible();
    }

    await page.getByLabel("Contraseña").fill("otra-mas");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Demasiados intentos" })).toBeVisible();
  });

  test("se puede cambiar la propia contraseña", async ({ page }) => {
    const entrarCon = async (clave: string) => {
      await page.goto("/login");
      await page.getByLabel("Correo").fill("cambio@erp.test");
      await page.getByLabel("Contraseña").fill(clave);
      await page.getByRole("button", { name: "Entrar" }).click();
    };

    await entrarCon("Cambio1234");
    await expect(page.getByRole("heading", { level: 1, name: /Hola, Usuario/ })).toBeVisible();

    await page.goto("/perfil");
    await page.getByLabel("Contraseña actual").fill("Cambio1234");
    await page.getByLabel("Nueva contraseña", { exact: true }).fill("NuevaClave99");
    await page.getByLabel("Confirmar nueva contraseña").fill("NuevaClave99");
    await page.getByRole("button", { name: "Cambiar contraseña" }).click();
    await expect(page.getByText("Contraseña actualizada")).toBeVisible();

    // La clave vieja ya no sirve y la nueva sí
    await page.getByRole("button", { name: "Cerrar sesión", exact: true }).click();
    await entrarCon("Cambio1234");
    await expect(page.getByRole("alert").filter({ hasText: "incorrectos" })).toBeVisible();
    await entrarCon("NuevaClave99");
    await expect(page.getByRole("heading", { level: 1, name: /Hola, Usuario/ })).toBeVisible();
  });
});