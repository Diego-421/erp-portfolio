import { describe, expect, it } from "vitest";
import { aCSV, celda } from "./csv";

describe("celda", () => {
  it("deja intacto el texto simple, con tildes", () => {
    expect(celda("Café del Valle")).toBe("Café del Valle");
  });

  it("deja intactos los números", () => {
    expect(celda(32000)).toBe("32000");
    expect(celda(-5)).toBe("-5"); // un número negativo NO es una fórmula
  });

  it("entrecomilla el texto que contiene el separador", () => {
    expect(celda("Gómez; Laura")).toBe('"Gómez; Laura"');
  });

  it("duplica las comillas dentro del texto", () => {
    expect(celda('Dijo "hola"')).toBe('"Dijo ""hola"""');
  });

  it("entrecomilla los saltos de línea", () => {
    expect(celda("línea 1\nlínea 2")).toBe('"línea 1\nlínea 2"');
  });

  it.each(["=SUMA(A1)", "+57300", "-cmd", "@usuario"])(
    "neutraliza posibles fórmulas de Excel: %s",
    (texto) => {
      expect(celda(texto).startsWith("'")).toBe(true);
    }
  );
});

describe("aCSV", () => {
  it("empieza con BOM para que Excel lea bien las tildes", () => {
    expect(aCSV([["a"]]).charCodeAt(0)).toBe(0xfeff);
  });

  it("separa con ; y termina las filas con salto de línea de Windows", () => {
    expect(aCSV([["a", "b"], [1, "x;y"]])).toBe('\uFEFFa;b\r\n1;"x;y"');
  });
});