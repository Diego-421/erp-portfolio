"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, requireUser } from "@/lib/auth";
import { registrar } from "@/lib/auditoria";
import { cop } from "@/lib/format";
import { ESTADOS, motivoBloqueo } from "@/lib/pedidos";
import { anularFacturaPorId } from "@/lib/facturacion";
import { formatearNumeroFactura } from "@/lib/finanzas";

export type EstadoForm = { error?: string };

const pedidoSchema = z.object({
  clienteId: z.coerce.number().int().positive("Selecciona un cliente"),
  items: z
    .array(
      z.object({
        productoId: z.coerce.number().int().positive("Selecciona un producto"),
        cantidad: z.coerce.number().int().positive("La cantidad debe ser mayor a 0"),
      })
    )
    .min(1, "Agrega al menos un producto"),
});

function refrescar() {
  revalidatePath("/");
  revalidatePath("/pedidos");
  revalidatePath("/productos");
}

export async function crearPedido(_prev: EstadoForm, formData: FormData): Promise<EstadoForm> {
  const usuario = await requireUser();

  const productoIds = formData.getAll("productoId");
  const cantidades = formData.getAll("cantidad");

  const parsed = pedidoSchema.safeParse({
    clienteId: formData.get("clienteId"),
    items: productoIds.map((p, i) => ({ productoId: p, cantidad: cantidades[i] })),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { clienteId, items } = parsed.data;

  // Si el mismo producto está en dos líneas, se suman las cantidades
  const agrupados = new Map<number, number>();
  for (const it of items) {
    agrupados.set(it.productoId, (agrupados.get(it.productoId) ?? 0) + it.cantidad);
  }

  try {
    await prisma.$transaction(async (tx) => {
      const cliente = await tx.cliente.findUnique({ where: { id: clienteId } });
      if (!cliente) throw new Error("El cliente ya no existe");

      const productos = await tx.producto.findMany({
        where: { id: { in: [...agrupados.keys()] } },
      });
      if (productos.length !== agrupados.size) throw new Error("Algún producto ya no existe");

      const pedido = await tx.pedido.create({
        data: {
          clienteId,
          items: {
            create: productos.map((p) => ({
              productoId: p.id,
              cantidad: agrupados.get(p.id)!,
              precio: p.precio, // precio congelado al momento de la venta
            })),
          },
        },
      });

      for (const p of productos) {
        const cantidad = agrupados.get(p.id)!;
        // Descuento atómico: solo actualiza si todavía hay stock suficiente
        const r = await tx.producto.updateMany({
          where: { id: p.id, stock: { gte: cantidad } },
          data: { stock: { decrement: cantidad } },
        });
        if (r.count === 0) throw new Error(`Stock insuficiente de "${p.nombre}"`);
      }

      const unidades = [...agrupados.values()].reduce((a, b) => a + b, 0);
      const total = productos.reduce((acc, p) => acc + p.precio * agrupados.get(p.id)!, 0);

      // Dentro de la transacción: si el registro falla, el pedido tampoco se guarda
      await registrar(
        {
          actor: usuario,
          accion: "CREAR",
          entidad: "Pedido",
          entidadId: pedido.id,
          detalle: `Creó el pedido #${pedido.id} de "${cliente.nombre}": ${unidades} unidades por ${cop.format(total)}`,
        },
        tx
      );
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "No se pudo crear el pedido" };
  }

  refrescar();
  redirect("/pedidos"); // redirect va fuera del try/catch a propósito
}

export async function cambiarEstado(id: number, estado: string): Promise<{ error?: string }> {
  const usuario = await requireUser();

  const datos = z
    .object({ id: z.number().int().positive(), estado: z.enum(ESTADOS) })
    .safeParse({ id, estado });
  if (!datos.success) return { error: "Datos no válidos" };

  try {
    await prisma.$transaction(async (tx) => {
      const pedido = await tx.pedido.findUnique({
        where: { id: datos.data.id },
        include: { items: true, factura: true },
      });
      if (!pedido) throw new Error("El pedido ya no existe");
      if (pedido.estado === datos.data.estado) return;

      // Reglas del flujo: qué cambios existen y cuáles requieren ser administrador
      const bloqueo = motivoBloqueo(pedido.estado, datos.data.estado, usuario.rol);
      if (bloqueo) throw new Error(bloqueo);

      const facturaEmitida = pedido.factura?.estado === "EMITIDA" ? pedido.factura : null;

      // Deshacer el pago de un pedido facturado dejaría una factura sin respaldo
      if (datos.data.estado === "PENDIENTE" && facturaEmitida) {
        throw new Error(`Primero anula la factura ${formatearNumeroFactura(facturaEmitida.numero)}`);
      }

      if (datos.data.estado === "CANCELADO") {
        for (const it of pedido.items) {
          await tx.producto.update({
            where: { id: it.productoId },
            data: { stock: { increment: it.cantidad } },
          });
        }
        // Si el pedido tenía factura, se anula junto con él
        if (facturaEmitida) {
          await anularFacturaPorId(tx, facturaEmitida.id, usuario, `se canceló el pedido #${pedido.id}`);
        }
      }

      await tx.pedido.update({
        where: { id: pedido.id },
        data: {
          estado: datos.data.estado,
          // Fecha de cobro: se guarda al pasar a Pagado y se borra si se deshace el pago
          ...(datos.data.estado === "PAGADO" && !pedido.pagadoEn ? { pagadoEn: new Date() } : {}),
          ...(datos.data.estado === "PENDIENTE" ? { pagadoEn: null } : {}),
        },
      });

      await registrar(
        {
          actor: usuario,
          accion: "CAMBIAR_ESTADO",
          entidad: "Pedido",
          entidadId: pedido.id,
          detalle:
            datos.data.estado === "CANCELADO"
              ? `Canceló el pedido #${pedido.id} (estaba ${pedido.estado}); el stock fue devuelto`
              : `Cambió el pedido #${pedido.id} de ${pedido.estado} a ${datos.data.estado}`,
        },
        tx
      );
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "No se pudo cambiar el estado" };
  }

  refrescar();
  return {};
}

export async function eliminarPedido(formData: FormData) {
  const usuario = await requireRole("ADMIN");
  const id = Number(formData.get("id"));

  const pedido = await prisma.pedido.findUnique({ where: { id }, include: { cliente: true, factura: true } });
  if (!pedido || pedido.estado !== "CANCELADO" || pedido.factura) return; // solo cancelados y sin factura

  await prisma.$transaction(async (tx) => {
    await tx.pedido.delete({ where: { id } }); // los ítems se borran en cascada
    await registrar(
      {
        actor: usuario,
        accion: "ELIMINAR",
        entidad: "Pedido",
        entidadId: id,
        detalle: `Eliminó el pedido cancelado #${id} de "${pedido.cliente.nombre}"`,
      },
      tx
    );
  });

  revalidatePath("/pedidos");
  revalidatePath("/");
}