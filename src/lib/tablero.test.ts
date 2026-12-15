import { describe, expect, it } from "vitest";
import { moverTarjeta, type Columna, type Tarjeta } from "./tablero";

const t = (id: number): Tarjeta => ({
  id,
  clienteId: 1,
  cliente: "Laura",
  total: 1000 * id,
  unidades: 1,
  productos: ["Café"],
  fecha: "1/1/2026",
});

const base = (): Columna[] => [
  { estado: "PENDIENTE", total: 2, tarjetas: [t(1), t(2)] },
  { estado: "PAGADO", total: 1, tarjetas: [t(3)] },
  { estado: "ENVIADO", total: 0, tarjetas: [] },
];

describe("moverTarjeta", () => {
  it("pasa la tarjeta a la columna destino, de primera", () => {
    const r = moverTarjeta(base(), 1, "PAGADO");
    expect(r[0].tarjetas.map((x) => x.id)).toEqual([2]);
    expect(r[1].tarjetas.map((x) => x.id)).toEqual([1, 3]);
  });

  it("actualiza los contadores de ambas columnas", () => {
    const r = moverTarjeta(base(), 2, "ENVIADO");
    expect(r.map((c) => c.total)).toEqual([1, 1, 1]);
  });

  it("si el destino es la misma columna, no cambia nada", () => {
    const columnas = base();
    expect(moverTarjeta(columnas, 1, "PENDIENTE")).toBe(columnas);
  });

  it("si el pedido no existe, no cambia nada", () => {
    const columnas = base();
    expect(moverTarjeta(columnas, 99, "PAGADO")).toBe(columnas);
  });

  it("si la columna destino no existe, no cambia nada", () => {
    const columnas = base();
    expect(moverTarjeta(columnas, 1, "INVENTADO")).toBe(columnas);
  });

  it("no modifica los datos originales", () => {
    const columnas = base();
    moverTarjeta(columnas, 1, "PAGADO");
    expect(columnas[0].tarjetas).toHaveLength(2);
    expect(columnas[1].total).toBe(1);
  });
});