import { describe, expect, it } from "vitest";
import { ESTADOS, motivoBloqueo, transicionesPermitidas } from "./pedidos";

describe("flujo normal del pedido", () => {
  it("un vendedor puede pasar de Pendiente a Pagado y de Pagado a Enviado", () => {
    expect(motivoBloqueo("PENDIENTE", "PAGADO", "VENDEDOR")).toBeNull();
    expect(motivoBloqueo("PAGADO", "ENVIADO", "VENDEDOR")).toBeNull();
  });

  it("un vendedor puede cancelar un pedido pendiente", () => {
    expect(motivoBloqueo("PENDIENTE", "CANCELADO", "VENDEDOR")).toBeNull();
  });

  it("quedarse en el mismo estado no es un cambio", () => {
    expect(motivoBloqueo("PAGADO", "PAGADO", "VENDEDOR")).toBeNull();
  });
});

describe("cambios que solo hace un administrador", () => {
  it("cancelar un pedido ya pagado", () => {
    expect(motivoBloqueo("PAGADO", "CANCELADO", "VENDEDOR")).toBe("Este cambio lo debe hacer un administrador");
    expect(motivoBloqueo("PAGADO", "CANCELADO", "ADMIN")).toBeNull();
  });

  it("deshacer un paso (Pagado → Pendiente, Enviado → Pagado)", () => {
    expect(motivoBloqueo("PAGADO", "PENDIENTE", "VENDEDOR")).not.toBeNull();
    expect(motivoBloqueo("PAGADO", "PENDIENTE", "ADMIN")).toBeNull();
    expect(motivoBloqueo("ENVIADO", "PAGADO", "VENDEDOR")).not.toBeNull();
    expect(motivoBloqueo("ENVIADO", "PAGADO", "ADMIN")).toBeNull();
  });
});

describe("cambios que nadie puede hacer", () => {
  it("un pedido enviado no se cancela, ni siquiera un administrador", () => {
    expect(motivoBloqueo("ENVIADO", "CANCELADO", "ADMIN")).toBe("Un pedido enviado no puede pasar a cancelado");
  });

  it("no se puede enviar un pedido que no se ha pagado", () => {
    expect(motivoBloqueo("PENDIENTE", "ENVIADO", "ADMIN")).toBe("Un pedido pendiente no puede pasar a enviado");
  });

  it("un pedido cancelado no se reactiva", () => {
    expect(motivoBloqueo("CANCELADO", "PENDIENTE", "ADMIN")).toBe("Un pedido cancelado no se puede reactivar");
  });
});

describe("transicionesPermitidas", () => {
  it("lista lo que puede hacer cada rol", () => {
    expect(transicionesPermitidas("PENDIENTE", "VENDEDOR")).toEqual(["PAGADO", "CANCELADO"]);
    expect(transicionesPermitidas("PAGADO", "VENDEDOR")).toEqual(["ENVIADO"]);
    expect(transicionesPermitidas("PAGADO", "ADMIN")).toEqual(["ENVIADO", "PENDIENTE", "CANCELADO"]);
    expect(transicionesPermitidas("ENVIADO", "VENDEDOR")).toEqual([]);
    expect(transicionesPermitidas("CANCELADO", "ADMIN")).toEqual([]);
  });

  it("un estado desconocido no permite nada", () => {
    expect(transicionesPermitidas("INVENTADO", "ADMIN")).toEqual([]);
  });

  it("nunca ofrece el mismo estado ni uno que no exista", () => {
    for (const estado of ESTADOS) {
      const destinos = transicionesPermitidas(estado, "ADMIN");
      expect(destinos).not.toContain(estado);
      for (const d of destinos) expect(ESTADOS).toContain(d);
    }
  });

  it("todo lo que se ofrece coincide con lo que motivoBloqueo acepta", () => {
    for (const estado of ESTADOS) {
      for (const rol of ["ADMIN", "VENDEDOR"] as const) {
        for (const destino of ESTADOS) {
          const ofrecido = transicionesPermitidas(estado, rol).includes(destino);
          const valido = destino !== estado && motivoBloqueo(estado, destino, rol) === null;
          expect(ofrecido).toBe(valido);
        }
      }
    }
  });
});