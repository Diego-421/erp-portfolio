import { contiene } from "@/lib/busqueda";
import { describe, expect, it } from "vitest";
import { construirWhere, leerFiltros, paramsActivos } from "./filtrosPedidos";

describe("leerFiltros", () => {
  it("sin parámetros no hay filtros", () => {
    const f = leerFiltros({});
    expect(f).toMatchObject({ q: "", estado: undefined, desde: null, hasta: null });
    expect(paramsActivos(f)).toEqual({});
  });

  it("acepta un estado válido", () => {
    expect(leerFiltros({ estado: "PAGADO" }).estado).toBe("PAGADO");
  });

  it("ignora un estado inventado", () => {
    expect(leerFiltros({ estado: "HACKEADO" }).estado).toBeUndefined();
  });

  it("lee fechas válidas", () => {
    const f = leerFiltros({ desde: "2026-12-01", hasta: "2026-12-31" });
    expect(f.desdeTexto).toBe("2026-12-01");
    expect(f.hastaTexto).toBe("2026-12-31");
  });

  it.each(["abc", "2026-13-01", "2026-02-31", "01/12/2026", ""])(
    "ignora la fecha inválida %j",
    (raw) => {
      expect(leerFiltros({ desde: raw }).desde).toBeNull();
    }
  );

  it("corrige un rango invertido", () => {
    const f = leerFiltros({ desde: "2026-12-10", hasta: "2026-12-01" });
    expect(f.desdeTexto).toBe("2026-12-01");
    expect(f.hastaTexto).toBe("2026-12-10");
  });

  it("limpia el texto de búsqueda", () => {
    expect(leerFiltros({ q: "  Laura " }).q).toBe("Laura");
  });
});

describe("construirWhere", () => {
  it("sin filtros no restringe nada", () => {
    expect(construirWhere(leerFiltros({}))).toEqual({});
  });

  it("filtra por estado", () => {
    expect(construirWhere(leerFiltros({ estado: "ENVIADO" }))).toEqual({ estado: "ENVIADO" });
  });

  it("'hasta' incluye todo ese día (llega hasta el inicio del día siguiente)", () => {
    const where = construirWhere(leerFiltros({ desde: "2026-12-01", hasta: "2026-12-31" }));
    expect(where.creadoEn?.gte).toEqual(new Date(2026, 11, 1));
    expect(where.creadoEn?.lt).toEqual(new Date(2027, 0, 1)); // cruza el fin de año sin problema
  });

  it("permite usar solo 'desde'", () => {
    const where = construirWhere(leerFiltros({ desde: "2026-12-01" }));
    expect(where.creadoEn).toEqual({ gte: new Date(2026, 11, 1) });
  });

  it("busca por nombre de cliente o de producto", () => {
    const where = construirWhere(leerFiltros({ q: "Café" }));
    expect(where.OR).toEqual([
      { cliente: { nombre: contiene("Café") } },
      { items: { some: { producto: { nombre: contiene("Café") } } } },
    ]);
  });

  it.each(["12", "#12"])("si el texto es un número (%s), también busca por n.º de pedido", (q) => {
    const where = construirWhere(leerFiltros({ q }));
    expect(where.OR).toContainEqual({ id: 12 });
  });

  it("combina todos los filtros", () => {
    const where = construirWhere(
      leerFiltros({ q: "Laura", estado: "PAGADO", desde: "2026-11-01", hasta: "2026-11-30" })
    );
    expect(where).toHaveProperty("estado", "PAGADO");
    expect(where).toHaveProperty("creadoEn");
    expect(where).toHaveProperty("OR");
  });
});

describe("paramsActivos", () => {
  it("devuelve solo lo que está activo, listo para armar un enlace", () => {
    const f = leerFiltros({ q: "Ana", estado: "PAGADO", desde: "2026-12-10", hasta: "2026-12-01" });
    expect(paramsActivos(f)).toEqual({
      q: "Ana",
      estado: "PAGADO",
      desde: "2026-12-01",
      hasta: "2026-12-10",
    });
  });
});