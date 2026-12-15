import { expect, test, type Page } from "@playwright/test";
import { entrar, esperandoAccion } from "./ayudas";

const tarjeta = (page: Page, cliente: string) => page.getByRole("listitem").filter({ hasText: cliente });
const columna = (page: Page, estado: string) => page.getByRole("region", { name: `Pedidos ${estado}` });

test.describe("Tablero de pedidos", () => {
  test("el administrador mueve una tarjeta con el selector", async ({ page }) => {
    await entrar(page, "admin");
    await page.goto("/pedidos/tablero");

    const card = tarjeta(page, "Cliente Tablero A");
    await esperandoAccion(page, () => card.getByLabel(/Mover el pedido/).selectOption("PAGADO"));

    await expect(columna(page, "pagado").getByText("Cliente Tablero A")).toBeVisible();
  });

  // Es la prueba menos segura de las que escribí: el arrastre depende de cómo el navegador simule el evento.
  // Si falla en tu máquina, la versión con selector (arriba) ya cubre la misma regla.
  test("el administrador arrastra una tarjeta a otra columna", async ({ page }) => {
    await entrar(page, "admin");
    await page.goto("/pedidos/tablero");

    const card = tarjeta(page, "Cliente Tablero B");
    await esperandoAccion(page, () => card.dragTo(columna(page, "pagado")));

    await expect(columna(page, "pagado").getByText("Cliente Tablero B")).toBeVisible();
  });

  test("nadie puede cancelar un pedido ya enviado", async ({ page }) => {
    await entrar(page, "admin");
    await page.goto("/pedidos/tablero");

    const opciones = tarjeta(page, "Cliente Enviado").getByLabel(/Mover el pedido/).locator("option");
    await expect(opciones).toHaveText(["En enviado", "Mover a pagado"]);
  });

  test("el vendedor avanza pedidos pero no cancela uno pagado", async ({ page }) => {
    await entrar(page, "vendedor");
    await page.goto("/pedidos/tablero");

    const opciones = tarjeta(page, "Cliente Vendedor").getByLabel(/Mover el pedido/).locator("option");
    await expect(opciones).toHaveText(["En pagado", "Mover a enviado"]);
  });

  test("el vendedor no puede mover un pedido enviado", async ({ page }) => {
    await entrar(page, "vendedor");
    await page.goto("/pedidos/tablero");

    const card = tarjeta(page, "Cliente Enviado");
    await expect(card.getByLabel(/Mover el pedido/)).toHaveCount(0);
    await expect(card).toHaveAttribute("draggable", "false");
  });
});