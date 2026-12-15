import { cache } from "react";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { leerSesion } from "@/lib/session";

export const ROLES = ["ADMIN", "VENDEDOR"] as const;
export type Rol = (typeof ROLES)[number];

// cache(): si se llama varias veces en la misma petición, consulta la BD una sola vez
export const usuarioActual = cache(async () => {
  const sesion = await leerSesion();
  if (!sesion) return null;
  const u = await prisma.usuario.findUnique({ where: { id: sesion.id } });
  // Deja de valer si la cuenta se desactivó o si se cerraron todas las sesiones (cambio de contraseña)
  if (!u || !u.activo || u.sesionVersion !== sesion.version) return null;
  return { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol as Rol };
});

export async function requireUser() {
  const u = await usuarioActual();
  if (!u) redirect("/login");
  return u;
}

export async function requireRole(...roles: Rol[]) {
  const u = await requireUser();
  if (!roles.includes(u.rol)) redirect("/");
  return u;
}