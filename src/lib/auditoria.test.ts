import { beforeEach, describe, expect, it, vi } from "vitest";

// Se reemplaza la base de datos real por una falsa: la prueba no toca ninguna BD
vi.mock("@/lib/prisma", () => ({
  prisma: { auditoria: { create: vi.fn() } },
}));

import { prisma } from "@/lib/prisma";
import { registrar } from "./auditoria";

const crearGlobal = vi.mocked(prisma.auditoria.create);

const datos = {
  actor: { id: 3, nombre: "Ana Admin" },
  accion: "CREAR",
  entidad: "Cliente",
  entidadId: 9,
  detalle: 'Creó al cliente "Laura"',
} as const;

beforeEach(() => {
  vi.clearAllMocks();
});

describe("registrar", () => {
  it("guarda la acción con los datos correctos", async () => {
    await registrar(datos);

    expect(crearGlobal).toHaveBeenCalledWith({
      data: {
        usuarioId: 3,
        usuarioNombre: "Ana Admin",
        accion: "CREAR",
        entidad: "Cliente",
        entidadId: 9,
        detalle: 'Creó al cliente "Laura"',
      },
    });
  });

  it("acepta un actor sin id (p. ej. un login fallido)", async () => {
    await registrar({
      actor: { nombre: "alguien@correo.co" },
      accion: "LOGIN_FALLIDO",
      entidad: "Acceso",
      detalle: "Credenciales incorrectas",
    });

    expect(crearGlobal).toHaveBeenCalledWith({
      data: expect.objectContaining({
        usuarioId: null,
        entidadId: null,
        usuarioNombre: "alguien@correo.co",
      }),
    });
  });

  it("si falla fuera de una transacción, no rompe la acción del usuario", async () => {
    crearGlobal.mockRejectedValueOnce(new Error("BD caída"));
    const consola = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(registrar(datos)).resolves.toBeUndefined();
    expect(consola).toHaveBeenCalled();
  });

  it("dentro de una transacción usa el cliente `tx` que recibe, no el global", async () => {
    const tx = { auditoria: { create: vi.fn().mockResolvedValue({}) } };

    // @ts-expect-error: un `tx` falso basta para esta prueba
    await registrar(datos, tx);

    expect(tx.auditoria.create).toHaveBeenCalledOnce();
    expect(crearGlobal).not.toHaveBeenCalled();
  });

  it("dentro de una transacción, si falla, propaga el error (para que se revierta todo)", async () => {
    const tx = { auditoria: { create: vi.fn().mockRejectedValue(new Error("fallo")) } };

    // @ts-expect-error: un `tx` falso basta para esta prueba
    await expect(registrar(datos, tx)).rejects.toThrow("fallo");
  });
});