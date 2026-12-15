export type PedidoResumen = {
  estado: string;
  creadoEn: Date;
  items: { cantidad: number; precio: number }[];
};

/** Cifras de la ficha de un cliente. Los pedidos cancelados no cuentan como compra. */
export function resumenCliente(pedidos: PedidoResumen[]) {
  const validos = pedidos.filter((p) => p.estado !== "CANCELADO");
  const gastado = validos.reduce(
    (acc, p) => acc + p.items.reduce((a, it) => a + it.cantidad * it.precio, 0),
    0
  );
  const ultimoPedido = pedidos.reduce<Date | null>(
    (max, p) => (!max || p.creadoEn > max ? p.creadoEn : max),
    null
  );

  return {
    total: pedidos.length,
    validos: validos.length,
    cancelados: pedidos.length - validos.length,
    gastado,
    ticketPromedio: validos.length > 0 ? gastado / validos.length : 0,
    ultimoPedido,
  };
}