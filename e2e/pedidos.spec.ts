import { expect, test } from "@playwright/test";
import { crearPedido, entrar, esperandoAccion, numeroDelUltimoPedido, stockDe } from "./ayudas";

test.describe("Pedidos y stock", () => {
  test("crear un pedido descuenta el stock", async ({ page }) => {
    await entrar(page, "admin");
    const antes = await stockDe(page, "Termo acero 1L");

    await crearPedido(page, { cliente: "Laura Gómez", producto: "Termo acero 1L", cantidad: 2 });

    expect(await stockDe(page, "Termo acero 1L")).toBe(antes - 2);
  });

  test("no deja pedir más unidades de las que hay", async ({ page }) => {
    await entrar(page, "admin");
    await page.goto("/pedidos/nuevo");
    await page.locator('select[name="clienteId"]').selectOption({ label: "Laura Gómez" });

    const opcion = page.locator('select[name="productoId"] option', { hasText: "Camiseta algodón" }).first();
    await page.locator('select[name="productoId"]').selectOption((await opcion.getAttribute("value")) ?? "");
    await page.locator('input[name="cantidad"]').fill("6"); // el stock es 5
    await page.getByRole("button", { name: "Crear pedido" }).click();

    await expect(page).toHaveURL(/\/pedidos\/nuevo/); // el pedido no se creó
  });

  test("cancelar un pedido pendiente devuelve el stock", async ({ page }) => {
    await entrar(page, "vendedor");
    const antes = await stockDe(page, "Café especial 500g");

    await crearPedido(page, { cliente: "Andrés Restrepo", producto: "Café especial 500g", cantidad: 3 });
    expect(await stockDe(page, "Café especial 500g")).toBe(antes - 3);

    const numero = await numeroDelUltimoPedido(page);
    page.once("dialog", (d) => d.accept()); // confirma "¿Cancelar el pedido?"
    await esperandoAccion(page, () => page.getByLabel(`Estado del pedido #${numero}`).selectOption("CANCELADO"));

    expect(await stockDe(page, "Café especial 500g")).toBe(antes);
  });
});