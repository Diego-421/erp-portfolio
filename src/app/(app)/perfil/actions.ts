"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { registrar } from "@/lib/auditoria";
import { limpiarIntentos, registrarIntentos, revisarLimite } from "@/lib/intentos";
import { MAX_INTENTOS_CORREO, mensajeBloqueo } from "@/lib/limite";
import { validarPassword } from "@/lib/password";
import { borrarSesion, crearSesion } from "@/lib/session";
import { MENSAJE_DEMO, modoDemo } from "@/lib/demo";

export type EstadoPassword = { error?: string; ok?: string };

export async function cambiarMiPassword(_prev: EstadoPassword, formData: FormData): Promise<EstadoPassword> {
  const sesion = await requireUser();
  if (modoDemo()) return { error: MENSAJE_DEMO };

  const actual = String(formData.get("actual") ?? "");
  const nueva = String(formData.get("nueva") ?? "");
  const confirmar = String(formData.get("confirmar") ?? "");

  if (!actual) return { error: "Escribe tu contraseña actual." };
  const problema = validarPassword(nueva);
  if (problema) return { error: problema };
  if (nueva !== confirmar) return { error: "La confirmación no coincide con la nueva contraseña." };
  if (nueva === actual) return { error: "La nueva contraseña debe ser distinta de la actual." };

  // Límite de intentos con la contraseña actual (por si alguien usa una sesión ajena para adivinarla)
  const clave = `clave:${sesion.id}`;
  const limite = await revisarLimite([{ clave, maximo: MAX_INTENTOS_CORREO }]);
  if (limite.bloqueado) return { error: mensajeBloqueo(limite.segundos) };

  const usuario = await prisma.usuario.findUnique({ where: { id: sesion.id } });
  if (!usuario) return { error: "Tu cuenta ya no existe." };

  if (!(await bcrypt.compare(actual, usuario.passwordHash))) {
    await registrarIntentos([clave]);
    return { error: "La contraseña actual no es correcta." };
  }
  await limpiarIntentos(clave);

  // Al subir la versión, las demás sesiones abiertas dejan de valer
  const version = usuario.sesionVersion + 1;
  await prisma.usuario.update({
    where: { id: usuario.id },
    data: { passwordHash: await bcrypt.hash(nueva, 10), sesionVersion: version },
  });
  await crearSesion(usuario.id, version); // esta sesión sí sigue activa

  await registrar({
    actor: usuario,
    accion: "CAMBIAR_CLAVE",
    entidad: "Usuario",
    entidadId: usuario.id,
    detalle: "Cambió su propia contraseña (se cerraron sus demás sesiones)",
  });

  revalidatePath("/perfil");
  return { ok: "Contraseña actualizada. Se cerraron tus demás sesiones abiertas." };
}

export async function cerrarTodasLasSesiones() {
  const usuario = await requireUser();
  if (modoDemo()) redirect("/perfil");

  await prisma.usuario.update({
    where: { id: usuario.id },
    data: { sesionVersion: { increment: 1 } },
  });
  await registrar({
    actor: usuario,
    accion: "CERRAR_SESIONES",
    entidad: "Usuario",
    entidadId: usuario.id,
    detalle: "Cerró sesión en todos sus dispositivos",
  });

  await borrarSesion();
  redirect("/login");
}