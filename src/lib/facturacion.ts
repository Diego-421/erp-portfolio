import type { PrismaClient } from "@/generated/prisma/client";
import { registrar } from "@/lib/auditoria";
import { cop } from "@/lib/format";
import { desglosarIva, formatearNumeroFactura } from "@/lib/finanzas";
import { IVA_PORCENTAJE } from "@/lib/negocio";

// `tx` es el cliente de una transacción de Prisma
type Tx = Pick<PrismaClient, "pedido" | "factura" | "auditoria">;
type Actor = { id?: number; nombre: string };

/** Emite la factura de un pedido pagado o enviado, con el siguiente número consecutivo. */
export async function emitirFacturaDePedido(tx: Tx, pedidoId: number, actor: Actor) {
  const pedido = await tx.pedido.findUnique({
    where: { id: pedidoId },
    include: { cliente: true, items: true, factura: true },
  });
  if (!pedido) throw new Error("El pedido no existe");
  if (pedido.estado !== "PAGADO" && pedido.estado !== "ENVIADO") {
    throw new Error("Solo se facturan pedidos pagados o enviados");
  }
  if (pedido.factura) {
    throw new Error(`Este pedido ya tiene la factura ${formatearNumeroFactura(pedido.factura.numero)}`);
  }

  const total = pedido.items.reduce((acc, it) => acc + it.cantidad * it.precio, 0);
  if (total <= 0) throw new Error("El pedido no tiene valor para facturar");
  const { subtotal, iva } = desglosarIva(total, IVA_PORCENTAJE);

  const ultima = await tx.factura.aggregate({ _max: { numero: true } });
  const numero = (ultima._max.numero ?? 0) + 1;

  const factura = await tx.factura.create({
    data: {
      numero,
      subtotal,
      ivaPorcentaje: IVA_PORCENTAJE,
      iva,
      total,
      clienteNombre: pedido.cliente.nombre,
      clienteEmail: pedido.cliente.email,
      clienteEmpresa: pedido.cliente.empresa,
      pedidoId: pedido.id,
      creadoPor: actor.nombre,
    },
  });

  await registrar(
    {
      actor,
      accion: "CREAR",
      entidad: "Factura",
      entidadId: factura.id,
      detalle: `Emitió la factura ${formatearNumeroFactura(numero)} del pedido #${pedido.id} por ${cop.format(total)}`,
    },
    tx
  );
  return factura;
}

/** Marca una factura como anulada (el número no se reutiliza). */
export async function anularFacturaPorId(tx: Tx, facturaId: number, actor: Actor, motivo: string) {
  const factura = await tx.factura.findUnique({ where: { id: facturaId } });
  if (!factura) throw new Error("La factura no existe");
  if (factura.estado === "ANULADA") throw new Error("La factura ya está anulada");

  await tx.factura.update({ where: { id: factura.id }, data: { estado: "ANULADA", anuladaEn: new Date() } });
  await registrar(
    {
      actor,
      accion: "ANULAR",
      entidad: "Factura",
      entidadId: factura.id,
      detalle: `Anuló la factura ${formatearNumeroFactura(factura.numero)}: ${motivo}`,
    },
    tx
  );
}