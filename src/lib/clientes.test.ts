import { describe, expect, it } from "vitest";
import { resumenCliente, type PedidoResumen } from "./clientes";

const pedido = (estado: string, dia: number, ...items: [number, number][]): PedidoResumen => ({
  estado,
  creadoEn: new Date(2026, 10, dia),
  items: items.map(([cantidad, precio]) => ({ cantidad, precio })),
});

describe("resumenCliente", () => {
  it("un cliente sin pedidos tiene todo en cero", () => {
    expect(resumenCliente([])).toEqual({
      total: 0,
      validos: 0,
      cancelados: 0,
      gastado: 0,
      ticketPromedio: 0,
      ultimoPedido: null,
    });
  });

  it("suma cantidad × precio de todos los ítems", () => {
    const r = resumenCliente([pedido("PAGADO", 1, [2, 1000], [1, 500]), pedido("ENVIADO", 2, [1, 2500])]);
    expect(r.gastado).toBe(5000);
    expect(r.ticketPromedio).toBe(2500);
  });

  it("los pedidos cancelados no suman ni cuentan para el ticket", () => {
    const r = resumenCliente([pedido("PAGADO", 1, [1, 1000]), pedido("CANCELADO", 2, [5, 9999])]);
    expect(r.gastado).toBe(1000);
    expect(r.validos).toBe(1);
    expect(r.cancelados).toBe(1);
    expect(r.total).toBe(2);
  });

  it("encuentra la fecha del pedido más reciente", () => {
    const r = resumenCliente([pedido("PAGADO", 3, [1, 1]), pedido("PAGADO", 20, [1, 1]), pedido("PAGADO", 7, [1, 1])]);
    expect(r.ultimoPedido).toEqual(new Date(2026, 10, 20));
  });
});