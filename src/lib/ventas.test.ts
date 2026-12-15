import { describe, expect, it } from "vitest";
import { calcularVentasMensuales, variacionPorcentual, type ItemVenta } from "./ventas";

const ahora = new Date(2026, 11, 7); // 7 de diciembre de 2026

const item = (
  mes: number,
  dia: number,
  pedidoId: number,
  cantidad: number,
  precio: number,
  clienteId = 1
): ItemVenta => ({
  cantidad,
  precio,
  pedidoId,
  clienteId,
  creadoEn: new Date(2026, mes, dia, 10, 0),
});

describe("calcularVentasMensuales", () => {
  it("devuelve 6 meses y el último es el mes actual", () => {
    const r = calcularVentasMensuales([], ahora);
    expect(r).toHaveLength(6);
    expect(r[5].mes).toBe("dic");
    expect(r[0].mes).toBe("jul");
  });

  it("sin ventas, todo en cero", () => {
    const r = calcularVentasMensuales([], ahora);
    expect(r.every((m) => m.ingresos === 0 && m.pedidos === 0)).toBe(true);
  });

  it("suma cantidad × precio dentro del mes", () => {
    const r = calcularVentasMensuales(
      [item(11, 1, 1, 2, 1000), item(11, 5, 2, 1, 500)],
      ahora
    );
    expect(r[5].ingresos).toBe(2500);
    expect(r[5].pedidos).toBe(2);
  });

  it("un pedido con varios ítems cuenta como un solo pedido", () => {
    const r = calcularVentasMensuales(
      [item(11, 1, 7, 1, 100), item(11, 1, 7, 2, 200), item(11, 1, 7, 3, 300)],
      ahora
    );
    expect(r[5].pedidos).toBe(1);
    expect(r[5].ingresos).toBe(1400);
  });

  it("separa los ingresos por mes", () => {
    const r = calcularVentasMensuales([item(10, 15, 1, 1, 1000), item(11, 2, 2, 1, 3000)], ahora);
    expect(r[4].ingresos).toBe(1000); // noviembre
    expect(r[5].ingresos).toBe(3000); // diciembre
  });

  it("ignora ventas anteriores al periodo", () => {
    const r = calcularVentasMensuales([item(5, 15, 1, 10, 10000)], ahora); // junio: fuera de los 6 meses
    expect(r.reduce((acc, m) => acc + m.ingresos, 0)).toBe(0);
  });

  it("funciona cuando el periodo cruza el cambio de año", () => {
    const enero = new Date(2027, 0, 15);
    const r = calcularVentasMensuales(
      [{ cantidad: 1, precio: 900, pedidoId: 1, clienteId: 1, creadoEn: new Date(2026, 11, 20) }],
      enero
    );
    expect(r[4].mes).toBe("dic");
    expect(r[4].ingresos).toBe(900);
    expect(r[5].mes).toBe("ene");
  });
  it("cuenta clientes distintos por mes (un cliente con dos pedidos cuenta una vez)", () => {
    const r = calcularVentasMensuales(
      [item(11, 1, 1, 1, 100, 7), item(11, 2, 2, 1, 100, 7), item(11, 3, 3, 1, 100, 8)],
      ahora
    );
    expect(r[5].pedidos).toBe(3);
    expect(r[5].clientes).toBe(2);
  });
});

describe("variacionPorcentual", () => {
  it("calcula un aumento", () => {
    expect(variacionPorcentual(150, 100)).toBe(50);
  });

  it("calcula una caída", () => {
    expect(variacionPorcentual(50, 100)).toBe(-50);
  });

  it("sin ventas el mes anterior no se puede comparar", () => {
    expect(variacionPorcentual(500, 0)).toBeNull();
  });
});