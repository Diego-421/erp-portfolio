import { describe, expect, it } from "vitest";
import { describirCambios } from "./diff";

describe("describirCambios", () => {
  it("lista solo los campos que cambiaron", () => {
    const antes = { nombre: "Termo", precio: 58000, stock: 8 };
    const despues = { nombre: "Termo", precio: 60000, stock: 5 };
    expect(describirCambios(antes, despues)).toBe("precio: 58000 → 60000; stock: 8 → 5");
  });

  it("avisa cuando no hubo cambios", () => {
    const datos = { nombre: "Termo", stock: 8 };
    expect(describirCambios(datos, { ...datos })).toBe("sin cambios");
  });

  it("detecta cambios en texto", () => {
    expect(describirCambios({ sku: "A-1" }, { sku: "A-2" })).toBe("sku: A-1 → A-2");
  });
});