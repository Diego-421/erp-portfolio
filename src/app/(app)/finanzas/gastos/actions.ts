"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { registrar } from "@/lib/auditoria";
import { leerFecha } from "@/lib/fechas";
import { CLAVES_GASTO, nombreCategoria } from "@/lib/finanzas";
import { cop } from "@/lib/format";

export type EstadoGasto = {
  error?: string;
  ok?: string;
  valores?: {
    fecha: string;
    concepto: string;
    categoria: string;
    monto: string;
    proveedor: string;
    notas: string;
  };
};

export async function crearGasto(_prev: EstadoGasto, formData: FormData): Promise<EstadoGasto> {
  const usuario = await requireRole("ADMIN");

  const valores = {
    fecha: String(formData.get("fecha") ?? ""),
    concepto: String(formData.get("concepto") ?? ""),
    categoria: String(formData.get("categoria") ?? ""),
    monto: String(formData.get("monto") ?? ""),
    proveedor: String(formData.get("proveedor") ?? ""),
    notas: String(formData.get("notas") ?? ""),
  };

  const fecha = leerFecha(valores.fecha);
  if (!fecha) return { error: "La fecha no es válida", valores };

  const categoria = CLAVES_GASTO.find((c) => c === valores.categoria);
  if (!categoria) return { error: "Elige una categoría", valores };

  const concepto = valores.concepto.trim();
  if (concepto.length < 2) return { error: "El concepto es obligatorio", valores };

  const monto = Number(valores.monto);
  if (!Number.isFinite(monto) || monto <= 0) return { error: "El monto debe ser mayor a 0", valores };

  const gasto = await prisma.gasto.create({
    data: {
      fecha,
      concepto,
      categoria,
      monto,
      proveedor: valores.proveedor.trim() || null,
      notas: valores.notas.trim() || null,
      creadoPor: usuario.nombre,
    },
  });

  await registrar({
    actor: usuario,
    accion: "CREAR",
    entidad: "Gasto",
    entidadId: gasto.id,
    detalle: `Registró un gasto de ${cop.format(monto)} (${nombreCategoria(categoria)}): ${concepto}`,
  });

  revalidatePath("/finanzas");
  revalidatePath("/finanzas/gastos");
  return { ok: "Gasto registrado" };
}

export async function eliminarGasto(formData: FormData) {
  const usuario = await requireRole("ADMIN");
  const id = Number(formData.get("id"));

  const gasto = await prisma.gasto.findUnique({ where: { id } });
  if (!gasto) return;

  await prisma.gasto.delete({ where: { id } });
  await registrar({
    actor: usuario,
    accion: "ELIMINAR",
    entidad: "Gasto",
    entidadId: id,
    detalle: `Eliminó el gasto de ${cop.format(gasto.monto)}: ${gasto.concepto}`,
  });

  revalidatePath("/finanzas");
  revalidatePath("/finanzas/gastos");
}