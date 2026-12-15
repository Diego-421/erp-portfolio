import { describe, expect, it } from "vitest";
import { enlaceWhatsApp, mensajePedido, normalizarTelefono } from "./whatsapp";

describe("normalizarTelefono", () => {
  it("agrega el código de país a un número local de 10 dígitos", () => {
    expect(normalizarTelefono("300 123 4567")).toBe("573001234567");
    expect(normalizarTelefono("(300) 123-4567")).toBe("573001234567");
  });

  it("respeta un número que ya trae el código de país", () => {
    expect(normalizarTelefono("+57 300 123 4567")).toBe("573001234567");
    expect(normalizarTelefono("0034 612 345 678")).toBe("34612345678");
  });

  it("acepta otro código de país por defecto", () => {
    expect(normalizarTelefono("612345678 9", "34")).toBe("346123456789");
  });

  it.each([null, undefined, "", "abc", "12345", "1".repeat(20)])("rechaza %j", (valor) => {
    expect(normalizarTelefono(valor as string | null | undefined)).toBeNull();
  });
});

describe("enlaceWhatsApp", () => {
  it("arma el enlace con el mensaje codificado", () => {
    const url = enlaceWhatsApp("3001234567", "Hola ñandú & más");
    expect(url).toBe(`https://wa.me/573001234567?text=${encodeURIComponent("Hola ñandú & más")}`);
  });

  it("sin teléfono válido no hay enlace", () => {
    expect(enlaceWhatsApp("", "Hola")).toBeNull();
  });
});

describe("mensajePedido", () => {
  const texto = mensajePedido({
    negocio: "Mi Tienda",
    cliente: "Laura",
    pedidoId: 12,
    estado: "Pagado",
    total: "$ 200.000",
    lineas: ["2 × Café", "1 × Termo"],
  });

  it("incluye cliente, número, productos, total y estado", () => {
    expect(texto).toContain("Hola Laura");
    expect(texto).toContain("pedido #12");
    expect(texto).toContain("• 2 × Café");
    expect(texto).toContain("• 1 × Termo");
    expect(texto).toContain("Total: $ 200.000");
    expect(texto).toContain("Estado: Pagado");
  });
});