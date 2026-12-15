import { describe, expect, it } from "vitest";
import { validarEntorno } from "./entorno";

const bueno = {
  SESSION_SECRET: "k8Jd92LmQp0xZv7WnB3cT5yHf1RaUe6GsOiXtYbNqMw=",
  DATABASE_URL: "file:./prisma/dev.db",
};

describe("validarEntorno", () => {
  it("una configuración correcta no tiene errores", () => {
    expect(validarEntorno(bueno).errores).toEqual([]);
  });

  it("falta el secreto de sesión", () => {
    expect(validarEntorno({ ...bueno, SESSION_SECRET: undefined }).errores[0]).toMatch(/Falta SESSION_SECRET/);
  });

  it("un secreto corto es un error", () => {
    expect(validarEntorno({ ...bueno, SESSION_SECRET: "corto" }).errores.join()).toMatch(/demasiado corto/);
  });

  it("un secreto de ejemplo es un error", () => {
    const r = validarEntorno({ ...bueno, SESSION_SECRET: "aqui-va-el-texto-largo-que-generaste-1234" });
    expect(r.errores.join()).toMatch(/ejemplo/);
  });

  it("en producción la base de datos es obligatoria; en desarrollo solo un aviso", () => {
    expect(validarEntorno({ ...bueno, DATABASE_URL: undefined, NODE_ENV: "production" }).errores).toContain(
      "Falta DATABASE_URL."
    );
    const dev = validarEntorno({ ...bueno, DATABASE_URL: undefined });
    expect(dev.errores).toEqual([]);
    expect(dev.avisos).toHaveLength(1);
  });

  it("avisa si las cuentas demo están visibles en producción", () => {
    const r = validarEntorno({ ...bueno, NODE_ENV: "production", MOSTRAR_CUENTAS_DEMO: "true" });
    expect(r.avisos.join()).toMatch(/demostración/);
  });
});