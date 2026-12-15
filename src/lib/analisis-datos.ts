import { prisma } from "@/lib/prisma";
import {
  calcularCobertura,
  evolucionPorProducto,
  participacion,
  resumirProductos,
  type ItemAnalisis,
  type Metrica,
} from "@/lib/analisis";

const MESES = 6;

export async function obtenerAnalisis(metrica: Metrica) {
  const ahora = new Date();
  const inicio = new Date(ahora.getFullYear(), ahora.getMonth() - (MESES - 1), 1);

  const [items, productos] = await Promise.all([
    // Ventas de los últimos 6 meses (los pedidos cancelados no cuentan)
    prisma.pedidoItem.findMany({
      where: { pedido: { estado: { not: "CANCELADO" }, creadoEn: { gte: inicio } } },
      select: {
        cantidad: true,
        precio: true,
        productoId: true,
        producto: { select: { nombre: true } },
        pedido: { select: { creadoEn: true } },
      },
    }),
    prisma.producto.findMany({ select: { id: true, nombre: true, stock: true }, orderBy: { nombre: "asc" } }),
  ]);

  const planos: ItemAnalisis[] = items.map((it) => ({
    productoId: it.productoId,
    nombre: it.producto.nombre,
    cantidad: it.cantidad,
    precio: it.precio,
    creadoEn: it.pedido.creadoEn,
  }));

  const filas = resumirProductos(planos, metrica);
  const top = filas.slice(0, 5);

  return {
    filas,
    top,
    porciones: participacion(filas, 5),
    evolucion: evolucionPorProducto(
      planos,
      ahora,
      MESES,
      top.map((f) => ({ id: f.id, nombre: f.nombre })),
      metrica
    ),
    cobertura: calcularCobertura(productos, planos, ahora, 30),
    totales: {
      productos: filas.length,
      unidades: filas.reduce((acc, f) => acc + f.unidades, 0),
      ingresos: filas.reduce((acc, f) => acc + f.ingresos, 0),
    },
  };
}