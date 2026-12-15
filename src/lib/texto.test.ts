import { describe, expect, it } from "vitest";
import { iniciales, normalizar } from "./texto";

describe("iniciales", () => {
  it("toma la primera letra del nombre y del apellido", () => {
    expect(iniciales("Vendedor Demo")).toBe("VD");
  });

  it("con una sola palabra devuelve una letra", () => {
    expect(iniciales("administrador")).toBe("A");
  });

  it("con varios nombres usa el primero y el último", () => {
    expect(iniciales("  ana  maría   lópez ")).toBe("AL");
  });

  it("con texto vacío devuelve un signo de interrogación", () => {
    expect(iniciales("   ")).toBe("?");
  });
});

describe("normalizar", () => {
  it("quita tildes y pasa a minúsculas", () => {
    expect(normalizar("Café ÁÉÍÓÚ Ñandú")).toBe("cafe aeiou nandu");
  });

  it("no cambia un texto que ya está limpio", () => {
    expect(normalizar("pedido 12")).toBe("pedido 12");
  });
});