import { describe, expect, it } from "vitest";
import { CLIENTES_DEMO, PRODUCTOS_DEMO, generarGastosDemo, generarPedidosDemo } from "./demo-generador";

const ahora = new Date(2026, 11, 15, 12);
const DIA = 86_400_000;
const pedidos = generarPedidosDemo(ahora, CLIENTES_DEMO.length, PRODUCTOS_DEMO.length);
const hace = (dias: number) => ahora.getTime() - dias * DIA;

describe("datos fijos de la demostración", () => {
  it("los SKU y los correos no se repiten", () => {
    expect(new Set(PRODUCTOS_DEMO.map((p) => p.sku)).size).toBe(PRODUCTOS_DEMO.length);
    expect(new Set(CLIENTES_DEMO.map((c) => c.email)).size).toBe(CLIENTES_DEMO.length);
  });

  it("incluye un producto con stock bajo y un cliente sin teléfono (para mostrar esos casos)", () => {
    expect(PRODUCTOS_DEMO.some((p) => p.stock < 10)).toBe(true);
    expect(CLIENTES_DEMO.some((c) => c.telefono === null)).toBe(true);
  });
});

describe("generarPedidosDemo", () => {
  it("siempre produce los mismos pedidos", () => {
    expect(generarPedidosDemo(ahora, CLIENTES_DEMO.length, PRODUCTOS_DEMO.length)).toEqual(pedidos);
  });

  it("no inventa fechas futuras y viene ordenado por fecha", () => {
    expect(pedidos.every((p) => p.fecha.getTime() <= ahora.getTime())).toBe(true);
    const fechas = pedidos.map((p) => p.fecha.getTime());
    expect(fechas).toEqual([...fechas].sort((a, b) => a - b));
  });

  it("los tres primeros clientes llevan más de 90 días sin comprar", () => {
    const suyos = pedidos.filter((p) => p.cliente < 3);
    expect(suyos.length).toBeGreaterThan(0);
    expect(suyos.every((p) => p.fecha.getTime() <= hace(90))).toBe(true);
  });

  it("los demás clientes compraron en los últimos 30 días", () => {
    for (let c = 3; c < CLIENTES_DEMO.length; c++) {
      expect(pedidos.some((p) => p.cliente === c && p.fecha.getTime() >= hace(30))).toBe(true);
    }
  });

  it("hay al menos dos pedidos pendientes de más de 30 días", () => {
    const viejos = pedidos.filter((p) => p.estado === "PENDIENTE" && p.fecha.getTime() <= hace(30));
    expect(viejos.length).toBeGreaterThanOrEqual(2);
  });

  it("solo usa estados, productos y cantidades válidos", () => {
    for (const p of pedidos) {
      expect(["PENDIENTE", "PAGADO", "ENVIADO", "CANCELADO"]).toContain(p.estado);
      expect(p.cliente).toBeLessThan(CLIENTES_DEMO.length);
      expect(p.lineas.length).toBeGreaterThan(0);
      for (const l of p.lineas) {
        expect(l.producto).toBeLessThan(PRODUCTOS_DEMO.length);
        expect(l.cantidad).toBeGreaterThanOrEqual(1);
      }
    }
  });
});

describe("generarGastosDemo", () => {
  const gastos = generarGastosDemo(ahora);

  it("no tiene fechas futuras y cubre casi todo el año", () => {
    expect(gastos.every((g) => g.fecha.getTime() <= ahora.getTime())).toBe(true);
    expect(gastos.length).toBeGreaterThan(50);
  });

  it("todos los montos son positivos", () => {
    expect(gastos.every((g) => g.monto > 0)).toBe(true);
  });
});