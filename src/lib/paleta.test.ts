import { describe, expect, it } from "vitest";
import { entradasPaleta, filtrarEntradas } from "./paleta";

describe("entradasPaleta", () => {
  it("el administrador ve usuarios y auditoría", () => {
    const textos = entradasPaleta("ADMIN").map((e) => e.texto);
    expect(textos).toContain("Usuarios");
    expect(textos).toContain("Auditoría");
    expect(textos).toContain("Nuevo producto");
  });

  it("el vendedor no ve opciones de administración", () => {
    const textos = entradasPaleta("VENDEDOR").map((e) => e.texto);
    expect(textos).not.toContain("Usuarios");
    expect(textos).not.toContain("Auditoría");
    expect(textos).not.toContain("Nuevo producto");
    expect(textos).toContain("Nuevo pedido");
  });

  it("no repite identificadores", () => {
    const ids = entradasPaleta("ADMIN").map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
    it("solo el administrador ve las finanzas", () => {
    expect(entradasPaleta("ADMIN").map((e) => e.texto)).toContain("Finanzas");
    expect(entradasPaleta("VENDEDOR").map((e) => e.texto)).not.toContain("Finanzas");
  });

  it("todos pueden ver los clientes inactivos", () => {
    expect(entradasPaleta("VENDEDOR").map((e) => e.texto)).toContain("Clientes inactivos");
  });
});

describe("filtrarEntradas", () => {
  const todas = entradasPaleta("ADMIN");

  it("sin texto devuelve todo", () => {
    expect(filtrarEntradas(todas, "  ")).toHaveLength(todas.length);
  });

  it("ignora tildes y mayúsculas", () => {
    const r = filtrarEntradas(todas, "AUDITORIA");
    expect(r.map((e) => e.texto)).toContain("Auditoría");
  });

  it("exige todas las palabras escritas", () => {
    const r = filtrarEntradas(todas, "nuevo ped");
    expect(r.map((e) => e.texto)).toEqual(["Nuevo pedido"]);
  });

  it("si nada coincide, devuelve una lista vacía", () => {
    expect(filtrarEntradas(todas, "zzzzz")).toEqual([]);
  });
});