import { describe, expect, it } from "vitest";
import {
  antiguedadCuentas,
  desglosarIva,
  formatearNumeroFactura,
  gastosPorCategoria,
  nombreCategoria,
  resumenMensualFinanzas,
  totalesFinanzas,
} from "./finanzas";

const ahora = new Date(2026, 11, 15);

describe("desglosarIva", () => {
  it("separa un total con IVA incluido", () => {
    expect(desglosarIva(119000, 19)).toEqual({ subtotal: 100000, iva: 19000, total: 119000 });
  });

  it("subtotal + IVA siempre suman el total, aun redondeando", () => {
    const r = desglosarIva(100001, 19);
    expect(r.subtotal + r.iva).toBe(100001);
  });

  it("con IVA 0 no cambia nada", () => {
    expect(desglosarIva(5000, 0)).toEqual({ subtotal: 5000, iva: 0, total: 5000 });
  });
});

describe("formatearNumeroFactura", () => {
  it("rellena con ceros", () => {
    expect(formatearNumeroFactura(12)).toBe("F-000012");
    expect(formatearNumeroFactura(1234567)).toBe("F-1234567");
  });
});

describe("resumenMensualFinanzas", () => {
  const ingresos = [
    { fecha: new Date(2026, 11, 2), monto: 119000 },
    { fecha: new Date(2026, 10, 5), monto: 238000 },
    { fecha: new Date(2025, 0, 5), monto: 999999 }, // fuera del periodo
  ];
  const gastos = [
    { fecha: new Date(2026, 11, 3), monto: 30000 },
    { fecha: new Date(2026, 10, 3), monto: 500000 },
  ];
  const r = resumenMensualFinanzas(ingresos, gastos, ahora, 6, 19);

  it("devuelve un punto por mes", () => {
    expect(r).toHaveLength(6);
  });

  it("calcula ingresos netos (sin IVA), gastos y utilidad del mes", () => {
    expect(r[5]).toMatchObject({ ingresos: 119000, iva: 19000, ingresosNetos: 100000, gastos: 30000, utilidad: 70000 });
    expect(r[5].margen).toBeCloseTo(70);
  });

  it("la utilidad puede ser negativa", () => {
    expect(r[4].utilidad).toBe(200000 - 500000);
  });

  it("un mes sin ingresos no tiene margen", () => {
    expect(r[0].margen).toBeNull();
  });

  it("con más de 6 meses la etiqueta incluye el año", () => {
    expect(resumenMensualFinanzas([], [], ahora, 12, 19)[11].etiqueta).toBe("dic 26");
  });

  it("los totales suman todos los meses", () => {
    const t = totalesFinanzas(r);
    expect(t.ingresos).toBe(357000);
    expect(t.gastos).toBe(530000);
    expect(t.utilidad).toBe(t.ingresosNetos - t.gastos);
  });
});

describe("gastosPorCategoria", () => {
  it("agrupa, ordena de mayor a menor y calcula porcentajes", () => {
    const r = gastosPorCategoria([
      { categoria: "ARRIENDO", monto: 300 },
      { categoria: "NOMINA", monto: 600 },
      { categoria: "ARRIENDO", monto: 100 },
    ]);
    expect(r.map((f) => f.categoria)).toEqual(["NOMINA", "ARRIENDO"]);
    expect(r[0].porcentaje).toBe(60);
    expect(r[1].total).toBe(400);
  });

  it("sin gastos devuelve una lista vacía", () => {
    expect(gastosPorCategoria([])).toEqual([]);
  });

  it("traduce el nombre de la categoría", () => {
    expect(nombreCategoria("SERVICIOS")).toBe("Servicios públicos");
    expect(nombreCategoria("RARA")).toBe("RARA");
  });
});

describe("antiguedadCuentas", () => {
  it("reparte los pedidos pendientes según su antigüedad", () => {
    const dia = 86_400_000;
    const r = antiguedadCuentas(
      [
        { total: 100, creadoEn: new Date(ahora.getTime() - 2 * dia) },
        { total: 200, creadoEn: new Date(ahora.getTime() - 15 * dia) },
        { total: 300, creadoEn: new Date(ahora.getTime() - 60 * dia) },
        { total: 50, creadoEn: new Date(ahora.getTime() - 40 * dia) },
      ],
      ahora
    );
    expect(r.map((t) => t.cantidad)).toEqual([1, 1, 2]);
    expect(r[2].total).toBe(350);
  });
});