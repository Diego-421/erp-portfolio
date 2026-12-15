import { describe, expect, it } from "vitest";
import { evaluarBloqueo, mensajeBloqueo } from "./limite";

const ahora = new Date(2026, 11, 15, 12, 0, 0);
const hace = (min: number) => new Date(ahora.getTime() - min * 60_000);

describe("evaluarBloqueo", () => {
  it("con menos intentos que el máximo no bloquea", () => {
    const r = evaluarBloqueo([hace(1), hace(2)], ahora, 5);
    expect(r).toMatchObject({ bloqueado: false, restantes: 3 });
  });

  it("al llegar al máximo, bloquea", () => {
    const r = evaluarBloqueo([hace(1), hace(2), hace(3), hace(4), hace(5)], ahora, 5);
    expect(r.bloqueado).toBe(true);
  });

  it("ignora los intentos que ya salieron de la ventana", () => {
    const r = evaluarBloqueo([hace(1), hace(2), hace(20), hace(30), hace(40)], ahora, 5);
    expect(r.bloqueado).toBe(false);
  });

  it("calcula cuándo se libera (cuando vence el intento más antiguo)", () => {
    const r = evaluarBloqueo([hace(10), hace(8), hace(6), hace(4), hace(2)], ahora, 5, 15);
    expect(r.reintentarEnSegundos).toBe(300);
  });

  it("con más intentos que el máximo, espera a que venza el que corresponde", () => {
    const r = evaluarBloqueo([hace(14), hace(12), hace(10), hace(8), hace(6), hace(4)], ahora, 5, 15);
    expect(r.reintentarEnSegundos).toBe(180);
  });

  it("sin intentos nunca bloquea", () => {
    expect(evaluarBloqueo([], ahora, 5).bloqueado).toBe(false);
  });
});

describe("mensajeBloqueo", () => {
  it("redondea hacia arriba y usa singular o plural", () => {
    expect(mensajeBloqueo(30)).toContain("1 minuto.");
    expect(mensajeBloqueo(61)).toContain("2 minutos.");
  });
});