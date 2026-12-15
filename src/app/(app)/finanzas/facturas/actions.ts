"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { anularFacturaPorId, emitirFacturaDePedido } from "@/lib/facturacion";

export async function emitirFactura(formData: FormData) {
  const usuario = await requireRole("ADMIN");
  const pedidoId = Number(formData.get("pedidoId"));

  const resultado = await prisma
    .$transaction((tx) => emitirFacturaDePedido(tx, pedidoId, usuario))
    .then(
      (factura) => ({ id: factura.id }),
      (e: unknown) => ({ error: e instanceof Error ? e.message : "No se pudo emitir la factura" })
    );

  if ("error" in resultado) {
    redirect(`/finanzas/facturas?error=${encodeURIComponent(resultado.error)}`);
  }

  revalidatePath("/finanzas");
  revalidatePath("/finanzas/facturas");
  revalidatePath(`/pedidos/${pedidoId}/comprobante`);
  redirect(`/finanzas/facturas/${resultado.id}`);
}

export async function anularFactura(formData: FormData) {
  const usuario = await requireRole("ADMIN");
  const id = Number(formData.get("id"));
  const motivo = String(formData.get("motivo") ?? "").trim() || "anulada por un administrador";

  const error = await prisma
    .$transaction((tx) => anularFacturaPorId(tx, id, usuario, motivo))
    .then(
      () => null,
      (e: unknown) => (e instanceof Error ? e.message : "No se pudo anular la factura")
    );

  revalidatePath("/finanzas");
  revalidatePath("/finanzas/facturas");
  redirect(error ? `/finanzas/facturas/${id}?error=${encodeURIComponent(error)}` : `/finanzas/facturas/${id}`);
}