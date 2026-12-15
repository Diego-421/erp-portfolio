"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, requireUser } from "@/lib/auth";
import { registrar } from "@/lib/auditoria";
import { describirCambios } from "@/lib/diff";
import { esViolacionUnica } from "@/lib/errores";

export type EstadoCliente = {
  error?: string;
  ok?: string;
  // Se devuelven los valores escritos para no perderlos si hay un error
  valores?: { nombre: string; email: string; telefono: string; empresa: string };
};

const esquema = z.object({
  nombre: z.string().trim().min(2, "El nombre es obligatorio"),
  email: z.email("Correo no válido").transform((e) => e.toLowerCase()),
  telefono: z.string().trim().optional(),
  empresa: z.string().trim().optional(),
});

function leerValores(formData: FormData) {
  return {
    nombre: String(formData.get("nombre") ?? ""),
    email: String(formData.get("email") ?? ""),
    telefono: String(formData.get("telefono") ?? ""),
    empresa: String(formData.get("empresa") ?? ""),
  };
}

/** Valida los datos y devuelve el cliente listo para guardar, o el mensaje de error. */
function analizar(valores: ReturnType<typeof leerValores>) {
  const datos = esquema.safeParse({
    nombre: valores.nombre,
    email: valores.email.trim(),
    telefono: valores.telefono || undefined,
    empresa: valores.empresa || undefined,
  });
  if (!datos.success) return { error: datos.error.issues[0].message };

  const telefono = datos.data.telefono || null;
  if (telefono && telefono.replace(/\D/g, "").length < 7) return { error: "El teléfono no parece válido" };

  return {
    cliente: {
      nombre: datos.data.nombre,
      email: datos.data.email,
      telefono,
      empresa: datos.data.empresa || null,
    },
  };
}

async function mensajeDeDuplicado(email: string) {
  const existente = await prisma.cliente.findUnique({ where: { email } });
  return existente
    ? `Ya existe un cliente con ese correo: ${existente.nombre}`
    : "Ya existe un cliente con ese correo";
}

export async function crearCliente(
  _prev: EstadoCliente,
  formData: FormData
): Promise<EstadoCliente> {
  const usuario = await requireUser();
  const valores = leerValores(formData);

  const analisis = analizar(valores);
  if ("error" in analisis) return { error: analisis.error, valores };

  try {
    const cliente = await prisma.cliente.create({ data: analisis.cliente });
    await registrar({
      actor: usuario,
      accion: "CREAR",
      entidad: "Cliente",
      entidadId: cliente.id,
      detalle: `Creó al cliente "${cliente.nombre}" (${cliente.email})`,
    });
  } catch (e) {
    if (esViolacionUnica(e)) return { error: await mensajeDeDuplicado(analisis.cliente.email), valores };
    return { error: "No se pudo crear el cliente. Inténtalo de nuevo.", valores };
  }

  revalidatePath("/clientes");
  return { ok: `Cliente "${analisis.cliente.nombre}" creado correctamente` };
}

export async function actualizarCliente(
  _prev: EstadoCliente,
  formData: FormData
): Promise<EstadoCliente> {
  const usuario = await requireUser();
  const id = Number(formData.get("id"));
  const valores = leerValores(formData);

  const analisis = analizar(valores);
  if ("error" in analisis) return { error: analisis.error, valores };

  const antes = await prisma.cliente.findUnique({ where: { id } });
  if (!antes) return { error: "El cliente ya no existe", valores };

  const nuevo = analisis.cliente;
  try {
    await prisma.cliente.update({ where: { id }, data: nuevo });
    await registrar({
      actor: usuario,
      accion: "EDITAR",
      entidad: "Cliente",
      entidadId: id,
      detalle: `Editó al cliente "${nuevo.nombre}": ${describirCambios(
        {
          nombre: antes.nombre,
          email: antes.email,
          telefono: antes.telefono ?? "",
          empresa: antes.empresa ?? "",
        },
        {
          nombre: nuevo.nombre,
          email: nuevo.email,
          telefono: nuevo.telefono ?? "",
          empresa: nuevo.empresa ?? "",
        }
      )}`,
    });
  } catch (e) {
    if (esViolacionUnica(e)) return { error: await mensajeDeDuplicado(nuevo.email), valores };
    return { error: "No se pudo guardar. Inténtalo de nuevo.", valores };
  }

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  return { ok: "Datos actualizados", valores };
}

export async function eliminarCliente(formData: FormData) {
  const usuario = await requireRole("ADMIN");
  const id = Number(formData.get("id"));

  const cliente = await prisma.cliente.findUnique({ where: { id } });
  if (!cliente) return;

  const tienePedidos = await prisma.pedido.count({ where: { clienteId: id } });
  if (tienePedidos > 0) return; // no borrar clientes con historial

  await prisma.cliente.delete({ where: { id } });
  await registrar({
    actor: usuario,
    accion: "ELIMINAR",
    entidad: "Cliente",
    entidadId: id,
    detalle: `Eliminó al cliente "${cliente.nombre}" (${cliente.email})`,
  });
  revalidatePath("/clientes");
}