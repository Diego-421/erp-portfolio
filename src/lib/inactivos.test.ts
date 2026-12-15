import { describe, expect, it } from "vitest";
import { clasificarClientes, type ClienteActividad } from "./inactivos";

const ahora = new Date(2026, 11, 15);
const hace = (dias: number) => new Date(ahora.getTime() - dias * 86_400_000);

const cliente = (id: number, creadoHace: number, compras: [number, number][]): ClienteActividad => ({
  id,
  nombre: `Cliente ${id}`,
  email: `c${id}@x.co`,
  telefono: null,
  empresa: null,
  creadoEn: hace(creadoHace),
  compras: compras.map(([diasAtras, total]) => ({ fecha: hace(diasAtras), total })),
});

describe("clasificarClientes", () => {
  it("un cliente que compró hace poco no es inactivo", () => {
    const r = clasificarClientes([cliente(1, 200, [[10, 1000]])], ahora, 60);
    expect(r.inactivos).toEqual([]);
  });

  it("un cliente cuya última compra es antigua sí lo es", () => {
    const r = clasificarClientes([cliente(1, 300, [[100, 1000], [90, 2000]])], ahora, 60);
    expect(r.inactivos).toHaveLength(1);
    expect(r.inactivos[0]).toMatchObject({ diasSinComprar: 90, pedidos: 2, gastado: 3000 });
  });

  it("se cuenta desde la compra más reciente, no desde la primera", () => {
    const r = clasificarClientes([cliente(1, 300, [[200, 1], [5, 1]])], ahora, 60);
    expect(r.inactivos).toEqual([]);
  });

  it("ordena primero a quienes más han gastado", () => {
    const r = clasificarClientes(
      [cliente(1, 300, [[100, 500]]), cliente(2, 300, [[100, 9000]]), cliente(3, 300, [[100, 2000]])],
      ahora,
      60
    );
    expect(r.inactivos.map((c) => c.id)).toEqual([2, 3, 1]);
  });

  it("los que nunca compraron van aparte, y solo si se registraron hace tiempo", () => {
    const r = clasificarClientes([cliente(1, 90, []), cliente(2, 5, [])], ahora, 60);
    expect(r.sinCompras.map((c) => c.id)).toEqual([1]);
    expect(r.inactivos).toEqual([]);
  });

  it("el límite de días es inclusivo", () => {
    const r = clasificarClientes([cliente(1, 300, [[60, 1]])], ahora, 60);
    expect(r.inactivos).toHaveLength(1);
  });
});