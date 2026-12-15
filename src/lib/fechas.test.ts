import { describe, expect, it } from "vitest";
import { aTexto, aTextoConHora, leerFecha, rangoDeFechas } from "./fechas";

describe("fechas", () => {
  it("rellena con ceros el mes y el día", () => {
    expect(aTexto(new Date(2026, 2, 5))).toBe("2026-03-05");
  });

  it("no mezcla el mes (los meses de JavaScript empiezan en 0)", () => {
    expect(aTexto(new Date(2026, 11, 31))).toBe("2026-12-31");
  });

  it("incluye hora y minutos con ceros", () => {
    expect(aTextoConHora(new Date(2026, 0, 9, 7, 4))).toBe("2026-01-09 07:04");
  });
});


describe("leerFecha", () => {
  it("lee una fecha válida", () => {
    expect(leerFecha("2026-12-07")).toEqual(new Date(2026, 11, 7));
  });

  it.each(["", "abc", "2026-02-31", "2026-13-01", "07/12/2026"])("rechaza %j", (raw) => {
    expect(leerFecha(raw)).toBeNull();
  });
});

describe("rangoDeFechas", () => {
  it("sin fechas no hay rango", () => {
    expect(rangoDeFechas(null, null)).toBeUndefined();
  });

  it("'hasta' incluye todo ese día", () => {
    const r = rangoDeFechas(new Date(2026, 11, 1), new Date(2026, 11, 31));
    expect(r).toEqual({ gte: new Date(2026, 11, 1), lt: new Date(2027, 0, 1) });
  });

  it("permite usar solo uno de los extremos", () => {
    expect(rangoDeFechas(new Date(2026, 0, 5), null)).toEqual({ gte: new Date(2026, 0, 5) });
  });
});