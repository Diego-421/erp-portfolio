import { prisma } from "@/lib/prisma";
import { IVA_PORCENTAJE } from "@/lib/negocio";
import {
  antiguedadCuentas,
  gastosPorCategoria,
  resumenMensualFinanzas,
  totalesFinanzas,
} from "@/lib/finanzas";

const suma = (items: { cantidad: number; precio: number }[]) =>
  items.reduce((acc, it) => acc + it.cantidad * it.precio, 0);

export async function obtenerFinanzas(meses: number) {
  const ahora = new Date();
  const inicio = new Date(ahora.getFullYear(), ahora.getMonth() - (meses - 1), 1);

  const [cobrados, gastos, pendientes] = await Promise.all([
    prisma.pedido.findMany({
      where: {
        estado: { in: ["PAGADO", "ENVIADO"] },
        // La fecha de cobro es pagadoEn; en pedidos antiguos (sin ese dato) se usa la de creación
        OR: [{ pagadoEn: { gte: inicio } }, { pagadoEn: null, creadoEn: { gte: inicio } }],
      },
      select: { creadoEn: true, pagadoEn: true, items: { select: { cantidad: true, precio: true } } },
    }),
    prisma.gasto.findMany({ where: { fecha: { gte: inicio } }, select: { fecha: true, monto: true, categoria: true } }),
    prisma.pedido.findMany({
      where: { estado: "PENDIENTE" },
      select: { creadoEn: true, items: { select: { cantidad: true, precio: true } } },
    }),
  ]);

  const ingresos = cobrados.map((p) => ({ fecha: p.pagadoEn ?? p.creadoEn, monto: suma(p.items) }));
  const mensual = resumenMensualFinanzas(
    ingresos,
    gastos.map((g) => ({ fecha: g.fecha, monto: g.monto })),
    ahora,
    meses,
    IVA_PORCENTAJE
  );
  const porCobrar = antiguedadCuentas(
    pendientes.map((p) => ({ total: suma(p.items), creadoEn: p.creadoEn })),
    ahora
  );

  return {
    mensual,
    totales: totalesFinanzas(mensual),
    categorias: gastosPorCategoria(gastos),
    porCobrar,
    porCobrarTotal: porCobrar.reduce((acc, t) => acc + t.total, 0),
    porCobrarCantidad: porCobrar.reduce((acc, t) => acc + t.cantidad, 0),
  };
}