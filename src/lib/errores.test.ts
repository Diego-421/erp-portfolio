import { describe, expect, it } from "vitest";
import { esViolacionUnica } from "./errores";

describe("esViolacionUnica", () => {
  it("reconoce el código P2002 de Prisma", () => {
    expect(esViolacionUnica({ code: "P2002" })).toBe(true);
  });

  it("ignora otros códigos de error", () => {
    expect(esViolacionUnica({ code: "P2025" })).toBe(false);
  });

  it("ignora errores comunes y valores raros", () => {
    expect(esViolacionUnica(new Error("algo falló"))).toBe(false);
    expect(esViolacionUnica(null)).toBe(false);
    expect(esViolacionUnica(undefined)).toBe(false);
    expect(esViolacionUnica("texto")).toBe(false);
  });
});