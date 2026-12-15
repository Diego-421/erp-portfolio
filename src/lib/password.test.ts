import { describe, expect, it } from "vitest";
import { validarPassword } from "./password";

describe("validarPassword", () => {
  it("acepta una contraseña con letras y números", () => {
    expect(validarPassword("Clave2026ok")).toBeNull();
  });

  it("rechaza las muy cortas", () => {
    expect(validarPassword("Ab1")).toMatch(/al menos 8/);
  });

  it("exige letra y número", () => {
    expect(validarPassword("soloLetrasAqui")).toMatch(/letra y un número/);
    expect(validarPassword("123456789")).toMatch(/letra y un número/);
  });

  it("rechaza las que superan el límite de bcrypt", () => {
    expect(validarPassword("a1".repeat(40))).toMatch(/demasiado larga/);
  });
});