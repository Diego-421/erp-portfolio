import { contiene } from "@/lib/busqueda";
import { describe, expect, it } from "vitest";
import {
  leerFiltrosFactura,
  leerFiltrosGasto,
  paramsFactura,
  paramsGasto,
  whereFactura,
  whereGasto,
} from "./finanzas-filtros";

describe("filtros de gastos", () => {
  it("sin parámetros no restringe nada", () => {
    expect(whereGasto(leerFiltrosGasto({}))).toEqual({});
  });

  it("ignora una categoría inventada y acepta una válida", () => {
    expect(leerFiltrosGasto({ categoria: "HACKEADO" }).categoria).toBeUndefined();
    expect(leerFiltrosGasto({ categoria: "ARRIENDO" }).categoria).toBe("ARRIENDO");
  });

  it("corrige un rango invertido e incluye todo el último día", () => {
    const f = leerFiltrosGasto({ desde: "2026-12-31", hasta: "2026-12-01" });
    expect(f.desdeTexto).toBe("2026-12-01");
    expect(whereGasto(f).fecha).toEqual({ gte: new Date(2026, 11, 1), lt: new Date(2027, 0, 1) });
  });

  it("busca por concepto o proveedor", () => {
    const where = whereGasto(leerFiltrosGasto({ q: "luz" }));
    expect(where.OR).toEqual([{ concepto: contiene("luz") }, { proveedor: contiene("luz") }]);
  });

  it("devuelve solo los filtros activos para armar enlaces", () => {
    expect(paramsGasto(leerFiltrosGasto({ q: "a", categoria: "NOMINA", desde: "2026-01-02" }))).toEqual({
      q: "a",
      categoria: "NOMINA",
      desde: "2026-01-02",
    });
  });
});

describe("filtros de facturas", () => {
  it("busca por número (con o sin prefijo) y por nombre de cliente", () => {
    const where = whereFactura(leerFiltrosFactura({ q: "F-000012" }));
    expect(where.OR).toContainEqual({ numero: 12 });
    expect(where.OR).toContainEqual({ clienteNombre: contiene("F-000012") });
  });

  it("un texto sin cifras solo busca por cliente", () => {
    const where = whereFactura(leerFiltrosFactura({ q: "Laura" }));
    expect(where.OR).toEqual([{ clienteNombre: contiene("Laura") }]);
  });

  it("filtra por estado válido e ignora uno inventado", () => {
    expect(whereFactura(leerFiltrosFactura({ estado: "ANULADA" }))).toEqual({ estado: "ANULADA" });
    expect(whereFactura(leerFiltrosFactura({ estado: "X" }))).toEqual({});
  });

  it("devuelve solo los filtros activos", () => {
    expect(paramsFactura(leerFiltrosFactura({ estado: "EMITIDA", hasta: "2026-03-04" }))).toEqual({
      estado: "EMITIDA",
      hasta: "2026-03-04",
    });
  });
});