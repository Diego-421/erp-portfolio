import { describe, expect, it } from "vitest";
import { construirTrazo } from "./sparkline";

describe("construirTrazo", () => {
  it("sin datos no dibuja nada", () => {
    expect(construirTrazo([])).toEqual({ linea: "", area: "", ultimo: null });
  });

  it("la línea empieza con un movimiento (M) y el área se cierra (Z)", () => {
    const t = construirTrazo([1, 3, 2, 5]);
    expect(t.linea.startsWith("M")).toBe(true);
    expect(t.area.endsWith("Z")).toBe(true);
  });

  it("un valor más alto queda más arriba (menor y)", () => {
    const sube = construirTrazo([1, 2, 3, 4, 10]);
    const baja = construirTrazo([10, 4, 3, 2, 1]);
    expect(sube.ultimo!.y).toBeLessThan(6);
    expect(baja.ultimo!.y).toBeGreaterThan(30);
  });

  it("una serie constante se dibuja en el centro", () => {
    expect(construirTrazo([5, 5, 5], 120, 36).ultimo!.y).toBe(18);
  });

  it("un solo valor queda centrado y sin romperse", () => {
    const t = construirTrazo([7], 120, 36);
    expect(t.ultimo).toEqual({ x: 60, y: 18 });
  });

  it("el último punto llega al borde derecho (menos el margen)", () => {
    expect(construirTrazo([1, 2, 3], 120, 36, 3).ultimo!.x).toBe(117);
  });
});