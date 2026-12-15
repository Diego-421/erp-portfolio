export type ItemVenta = {
  cantidad: number;
  precio: number;
  pedidoId: number;
  clienteId: number;
  creadoEn: Date;
};
export type VentaMes = { mes: string; ingresos: number; pedidos: number; clientes: number };

/** Suma ingresos y cuenta pedidos por mes, para los últimos N meses (el último es el mes de `ahora`). */
export function calcularVentasMensuales(
  items: ItemVenta[],
  ahora: Date,
  cantidadMeses = 6
): VentaMes[] {
  const meses = Array.from({ length: cantidadMeses }, (_, i) => {
    const f = new Date(ahora.getFullYear(), ahora.getMonth() - (cantidadMeses - 1 - i), 1);
    return {
      clave: `${f.getFullYear()}-${f.getMonth()}`,
      mes: f.toLocaleDateString("es-CO", { month: "short" }).replace(".", ""),
      ingresos: 0,
      pedidos: new Set<number>(), // un pedido con varios ítems cuenta una sola vez
      clientes: new Set<number>(), // clientes distintos que compraron ese mes
    };
  });

  for (const item of items) {
    const f = item.creadoEn;
    const mes = meses.find((m) => m.clave === `${f.getFullYear()}-${f.getMonth()}`);
    if (!mes) continue; // fuera del periodo
    mes.ingresos += item.cantidad * item.precio;
    mes.pedidos.add(item.pedidoId);
    mes.clientes.add(item.clienteId);
  }

  return meses.map((m) => ({
    mes: m.mes,
    ingresos: m.ingresos,
    pedidos: m.pedidos.size,
    clientes: m.clientes.size,
  }));
}

/** Variación en %. Devuelve null si el periodo anterior no tiene ventas (no se puede comparar). */
export function variacionPorcentual(actual: number, anterior: number) {
  return anterior > 0 ? ((actual - anterior) / anterior) * 100 : null;
}