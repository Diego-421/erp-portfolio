import { prisma } from "@/lib/prisma";
import { ESTADOS } from "@/lib/pedidos";
import { calcularVentasMensuales, variacionPorcentual } from "@/lib/ventas";

const MESES = 6;

export async function obtenerDashboard() {
  const ahora = new Date();
  const inicioPeriodo = new Date(ahora.getFullYear(), ahora.getMonth() - (MESES - 1), 1);

  const [items, porEstado, topRaw, ultimos, stockBajo, totalClientes] = await Promise.all([
    // Ítems de pedidos no cancelados de los últimos 6 meses
    prisma.pedidoItem.findMany({
      where: { pedido: { estado: { not: "CANCELADO" }, creadoEn: { gte: inicioPeriodo } } },
      select: {
        cantidad: true,
        precio: true,
        pedidoId: true,
        pedido: { select: { creadoEn: true, clienteId: true } },
      },
    }),
    prisma.pedido.groupBy({ by: ["estado"], _count: { _all: true } }),
    prisma.pedidoItem.groupBy({
      by: ["productoId"],
      where: { pedido: { estado: { not: "CANCELADO" } } },
      _sum: { cantidad: true },
      orderBy: { _sum: { cantidad: "desc" } },
      take: 5,
    }),
    prisma.pedido.findMany({
      orderBy: [{ actualizadoEn: "desc" }, { id: "desc" }],
      take: 5,
      include: { cliente: true, items: true },
    }),
    prisma.producto.findMany({ where: { stock: { lt: 10 } }, orderBy: { stock: "asc" }, take: 5 }),
    prisma.cliente.count(),
  ]);

  // La suma cantidad × precio se hace en código porque Prisma no multiplica columnas
  const ventasMensuales = calcularVentasMensuales(
    items.map((it) => ({
      cantidad: it.cantidad,
      precio: it.precio,
      pedidoId: it.pedidoId,
      clienteId: it.pedido.clienteId,
      creadoEn: it.pedido.creadoEn,
    })),
    ahora,
    MESES
  );

  const actual = ventasMensuales[MESES - 1];
  const anterior = ventasMensuales[MESES - 2];

  // Pedidos por estado (rellena con 0 los que no existen)
  const estados = ESTADOS.map((estado) => ({
    estado,
    cantidad: porEstado.find((e) => e.estado === estado)?._count._all ?? 0,
  }));

  // Top productos: se traen los nombres en una sola consulta
  const productos = await prisma.producto.findMany({
    where: { id: { in: topRaw.map((t) => t.productoId) } },
    select: { id: true, nombre: true },
  });
  const topProductos = topRaw.map((t) => ({
    nombre: productos.find((p) => p.id === t.productoId)?.nombre ?? "Producto eliminado",
    unidades: t._sum.cantidad ?? 0,
  }));

  return {
    mesActual: ahora.toLocaleDateString("es-CO", { month: "long", year: "numeric" }),
    ventasMensuales,
    ingresosMes: actual.ingresos,
    pedidosMes: actual.pedidos,
    ticketPromedio: actual.pedidos > 0 ? actual.ingresos / actual.pedidos : 0,
    variacion: variacionPorcentual(actual.ingresos, anterior.ingresos),
    totalClientes,
    clientesActivosMes: actual.clientes,
    // Series de 6 meses para los mini-gráficos de las tarjetas
    tendencias: {
      pedidos: ventasMensuales.map((v) => v.pedidos),
      ticket: ventasMensuales.map((v) => (v.pedidos > 0 ? v.ingresos / v.pedidos : 0)),
      clientes: ventasMensuales.map((v) => v.clientes),
    },
    estados,
    topProductos,
    stockBajo,
    ultimos,
  };
}