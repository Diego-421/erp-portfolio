import { prisma } from "@/lib/prisma";
import type { PrismaClient } from "@/generated/prisma/client";

export const ACCIONES = [
  "CREAR",
  "EDITAR",
  "ELIMINAR",
  "CAMBIAR_ESTADO",
  "CAMBIAR_ROL",
  "ACTIVAR",
  "DESACTIVAR",
  "CAMBIAR_CLAVE",
  "ANULAR",
  "LOGIN",
  "LOGIN_FALLIDO",
  "CERRAR_SESIONES"
] as const;

export const ENTIDADES = ["Cliente", "Producto", "Pedido", "Usuario", "Gasto", "Factura", "Acceso"] as const;

export type Accion = (typeof ACCIONES)[number];
export type Entidad = (typeof ENTIDADES)[number];

type Datos = {
  /** Quién hizo la acción. Sin id cuando no hay un usuario identificado (p. ej. un login fallido). */
  actor: { id?: number; nombre: string };
  accion: Accion;
  entidad: Entidad;
  entidadId?: number;
  detalle: string;
};

/**
 * Guarda una línea en el registro de auditoría.
 *
 * - Con `db` (el `tx` de una transacción): se guarda junto con el cambio. Si falla, TODO se revierte,
 *   así nunca existe un cambio importante sin su registro.
 * - Sin `db`: si el registro falla, solo se avisa en consola; no se rompe la acción del usuario.
 */
export async function registrar(datos: Datos, db?: Pick<PrismaClient, "auditoria">) {
  const data = {
    usuarioId: datos.actor.id ?? null,
    usuarioNombre: datos.actor.nombre,
    accion: datos.accion,
    entidad: datos.entidad,
    entidadId: datos.entidadId ?? null,
    detalle: datos.detalle,
  };

  if (db) {
    await db.auditoria.create({ data });
    return;
  }

  try {
    await prisma.auditoria.create({ data });
  } catch (error) {
    console.error("No se pudo registrar la auditoría:", error);
  }
}