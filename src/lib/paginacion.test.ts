import { describe, expect, it } from "vitest";
import { datosPagina, leerBusqueda, TAM_PAGINA } from "./paginacion";

describe("leerBusqueda", () => {
  it("devuelve cadena vacía si no hay texto", () => {
    expect(leerBusqueda(undefined)).toBe("");
  });

  it("quita espacios al inicio y al final", () => {
    expect(leerBusqueda("  laura  ")).toBe("laura");
  });

  it("recorta textos de más de 80 caracteres", () => {
    expect(leerBusqueda("a".repeat(200))).toHaveLength(80);
  });
});

describe("datosPagina", () => {
  it("usa la página 1 por defecto", () => {
    expect(datosPagina(35)).toEqual({ pagina: 1, totalPaginas: 4, skip: 0, take: TAM_PAGINA });
  });

  it("calcula el desplazamiento de una página intermedia", () => {
    const r = datosPagina(35, "3");
    expect(r.pagina).toBe(3);
    expect(r.skip).toBe(20);
  });

  it.each(["abc", "-3", "0", "2.5", ""])("ignora la página inválida %j", (raw) => {
    expect(datosPagina(35, raw).pagina).toBe(1);
  });

  it("si piden una página que no existe, usa la última", () => {
    const r = datosPagina(35, "99");
    expect(r.pagina).toBe(4);
    expect(r.skip).toBe(30);
  });

  it("con 0 resultados hay una sola página", () => {
    expect(datosPagina(0)).toMatchObject({ pagina: 1, totalPaginas: 1, skip: 0 });
  });

  it("un total exacto no crea una página vacía de más", () => {
    expect(datosPagina(20).totalPaginas).toBe(2);
  });

  it("acepta un tamaño de página personalizado", () => {
    expect(datosPagina(100, "2", 20)).toMatchObject({ totalPaginas: 5, skip: 20, take: 20 });
  });
});