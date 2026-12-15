import { expect, test } from "@playwright/test";
import { crearPedido, entrar, esperandoAccion, numeroDelUltimoPedido } from "./ayudas";

test.describe("Comprobante y facturación", () => {
  test("pagar, facturar y cancelar el pedido: la factura queda anulada", async ({ page }) => {
    await entrar(page, "admin");
    await crearPedido(page, { cliente: "Laura Gómez", producto: "Café especial 500g", cantidad: 1 });
    const numero = await numeroDelUltimoPedido(page);

    await esperandoAccion(page, () => page.getByLabel(`Estado del pedido #${numero}`).selectOption("PAGADO"));

    // Comprobante → emitir factura
    await page.getByRole("link", { name: `#${numero}`, exact: true }).click();
    await expect(page.getByText("Comprobante de pedido")).toBeVisible();
    await page.getByRole("button", { name: "Emitir factura" }).click();

    const numeroFactura = page.getByText(/F-\d{6}/).first();
    await expect(numeroFactura).toBeVisible();
    const codigo = ((await numeroFactura.innerText()).match(/F-\d{6}/) ?? [""])[0];

    // Cancelar el pedido anula la factura
    await page.goto("/pedidos");
    page.once("dialog", (d) => d.accept());
    await esperandoAccion(page, () => page.getByLabel(`Estado del pedido #${numero}`).selectOption("CANCELADO"));

    await page.goto("/finanzas/facturas");
    await expect(page.getByRole("row").filter({ hasText: codigo })).toContainText("Anulada");
  });

  test("el comprobante ofrece WhatsApp solo si el cliente tiene teléfono", async ({ page }) => {
    await entrar(page, "admin");

    // Laura tiene teléfono
    await crearPedido(page, { cliente: "Laura Gómez", producto: "Café especial 500g", cantidad: 1 });
    let numero = await numeroDelUltimoPedido(page);
    await page.goto(`/pedidos/${numero}/comprobante`);
    await expect(page.getByRole("link", { name: /Enviar por WhatsApp/ })).toHaveAttribute(
      "href",
      /^https:\/\/wa\.me\/573001234567\?text=/
    );

    // Andrés no
    await crearPedido(page, { cliente: "Andrés Restrepo", producto: "Café especial 500g", cantidad: 1 });
    numero = await numeroDelUltimoPedido(page);
    await page.goto(`/pedidos/${numero}/comprobante`);
    await expect(page.getByRole("link", { name: /Enviar por WhatsApp/ })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /agrega el teléfono del cliente/ })).toBeVisible();
  });
});