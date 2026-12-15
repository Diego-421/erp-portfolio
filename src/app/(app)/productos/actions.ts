"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { registrar } from "@/lib/auditoria";
import { describirCambios } from "@/lib/diff";

export type EstadoProducto = {
  error?: string;
  // Se devuelven los valores escritos para no perderlos si hay un error
  valores?: { nombre: string; sku: string; precio: string; stock: string };
};

const esquema = z.object({
  nombre: z.string().trim().min(2, "El nombre es obligatorio"),
  sku: z
    .string()
    .trim()
    .min(2, "El SKU es obligatorio")
    .transform((s) => s.toUpperCase()),
  precio: z.coerce.number().positive("El precio debe ser mayor a 0"),
  stock: z.coerce
    .number()
    .int("El stock debe ser un número entero")
    .min(0, "El stock no puede ser negativo"),
});

export async function guardarProducto(
  _prev: EstadoProducto,
  formData: FormData
): Promise<EstadoProducto> {
  const usuario = await requireRole("ADMIN");

  const valores = {
    nombre: String(formData.get("nombre") ?? ""),
    sku: String(formData.get("sku") ?? ""),
    precio: String(formData.get("precio") ?? ""),
    stock: String(formData.get("stock") ?? ""),
  };

  const datos = esquema.safeParse(valores);
  if (!datos.success) return { error: datos.error.issues[0].message, valores };

  const id = formData.get("id"); // si viene, es edición; si no, creación

  try {
    if (id) {
      const antes = await prisma.producto.findUnique({ where: { id: Number(id) } });
      const producto = await prisma.producto.update({ where: { id: Number(id) }, data: datos.data });
      await registrar({
        actor: usuario,
        accion: "EDITAR",
        entidad: "Producto",
        entidadId: producto.id,
        detalle: `Editó "${producto.nombre}": ${describirCambios(
          {
            nombre: antes?.nombre ?? "",
            sku: antes?.sku ?? "",
            precio: antes?.precio ?? 0,
            stock: antes?.stock ?? 0,
          },
          datos.data
        )}`,
      });
    } else {
      const producto = await prisma.producto.create({ data: datos.data });
      await registrar({
        actor: usuario,
        accion: "CREAR",
        entidad: "Producto",
        entidadId: producto.id,
        detalle: `Creó el producto "${producto.nombre}" (${producto.sku}) con stock ${producto.stock}`,
      });
    }
  } catch (e) {
    const duplicado = typeof e === "object" && e !== null && "code" in e && e.code === "P2002";
    return {
      error: duplicado ? "Ya existe un producto con ese SKU" : "No se pudo guardar el producto",
      valores,
    };
  }

  revalidatePath("/productos");
  revalidatePath("/");
  redirect("/productos");
}

export async function eliminarProducto(formData: FormData) {
  const usuario = await requireRole("ADMIN");
  const id = Number(formData.get("id"));

  const producto = await prisma.producto.findUnique({ where: { id } });
  if (!producto) return;

  const enPedidos = await prisma.pedidoItem.count({ where: { productoId: id } });
  if (enPedidos > 0) {
    redirect(
      "/productos?error=" +
        encodeURIComponent(
          "No se puede eliminar: el producto tiene pedidos asociados. Edítalo y ponle stock 0 para que deje de ofrecerse."
        )
    );
  }

  await prisma.producto.delete({ where: { id } });
  await registrar({
    actor: usuario,
    accion: "ELIMINAR",
    entidad: "Producto",
    entidadId: id,
    detalle: `Eliminó el producto "${producto.nombre}" (${producto.sku})`,
  });
  revalidatePath("/productos");
  revalidatePath("/");
}