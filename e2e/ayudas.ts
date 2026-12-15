import { expect, type Page } from "@playwright/test";

export const USUARIOS = {
  admin: { correo: "admin@erp.test", clave: "Admin1234", saludo: "Administrador" },
  vendedor: { correo: "vendedor@erp.test", clave: "Vendedor1234", saludo: "Vendedor" },
} as const;

export async function entrar(page: Page, rol: keyof typeof USUARIOS) {
  const u = USUARIOS[rol];
  await page.goto("/login");
  await page.getByLabel("Correo").fill(u.correo);
  await page.getByLabel("Contraseña").fill(u.clave);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { level: 1, name: `Hola, ${u.saludo}` })).toBeVisible();
}

/**
- Hace algo que lanza una acción del servidor y espera a que ella termine.
- Sin esto, navegar justo después podría cancelar el cambio a medio guardar.
 */
export async function esperandoAccion(page: Page, hacer: () => Promise<unknown>) {
  const respuesta = page.waitForResponse((r) => r.request().method() === "POST");
  await hacer();
  await respuesta;
}

export async function stockDe(page: Page, producto: string) {
  await page.goto(`/productos?q=${encodeURIComponent(producto)}`);
  const fila = page.getByRole("row").filter({ hasText: producto });
  return Number(await fila.getByRole("cell").nth(3).innerText()); // columnas: Producto, SKU, Precio, Stock
}

export async function crearPedido(page: Page, datos: { cliente: string; producto: string; cantidad: number }) {
  await page.goto("/pedidos/nuevo");
  await page.locator('select[name="clienteId"]').selectOption({ label: datos.cliente });

  const opcion = page.locator('select[name="productoId"] option', { hasText: datos.producto }).first();
  const valor = (await opcion.getAttribute("value")) ?? "";
  await page.locator('select[name="productoId"]').selectOption(valor);

  await page.locator('input[name="cantidad"]').fill(String(datos.cantidad));
  await page.getByRole("button", { name: "Crear pedido" }).click();
  await expect(page).toHaveURL(/\/pedidos$/);
}

/** Número del pedido más reciente (el primero de la lista). */
export async function numeroDelUltimoPedido(page: Page) {
  await page.goto("/pedidos");
  const enlace = page.getByRole("row").nth(1).getByRole("link").first(); // la fila 0 es el encabezado
  return Number((await enlace.innerText()).replace("#", ""));
}