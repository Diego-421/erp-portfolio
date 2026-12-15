"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole, ROLES } from "@/lib/auth";
import { registrar } from "@/lib/auditoria";
import { MENSAJE_DEMO, modoDemo } from "@/lib/demo";
import { esViolacionUnica } from "@/lib/errores";

export type EstadoUsuario = { error?: string; ok?: string };

const nuevoUsuario = z.object({
  nombre: z.string().trim().min(2, "El nombre es obligatorio"),
  email: z.email("Correo no válido").transform((e) => e.toLowerCase()),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
  rol: z.enum(ROLES),
});

export async function crearUsuario(
  _prev: EstadoUsuario,
  formData: FormData
): Promise<EstadoUsuario> {
  const admin = await requireRole("ADMIN");
  if (modoDemo()) return { error: MENSAJE_DEMO };

  const datos = nuevoUsuario.safeParse({
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    password: formData.get("password"),
    rol: formData.get("rol"),
  });
  if (!datos.success) return { error: datos.error.issues[0].message };

  try {
    const creado = await prisma.usuario.create({
      data: {
        nombre: datos.data.nombre,
        email: datos.data.email,
        rol: datos.data.rol,
        passwordHash: await bcrypt.hash(datos.data.password, 10),
      },
    });
    await registrar({
      actor: admin,
      accion: "CREAR",
      entidad: "Usuario",
      entidadId: creado.id,
      detalle: `Creó al usuario "${creado.nombre}" (${creado.email}) con rol ${creado.rol}`,
    });
  } catch (e) {
    return {
      error: esViolacionUnica(e) ? "Ya existe un usuario con ese correo" : "No se pudo crear el usuario",
    };
  }

  revalidatePath("/usuarios");
  return { ok: "Usuario creado correctamente" };
}

export async function actualizarRol(formData: FormData) {
  const admin = await requireRole("ADMIN");
  if (modoDemo()) return;

  const id = Number(formData.get("id"));
  const rol = z.enum(ROLES).parse(formData.get("rol"));

  // Un admin no puede quitarse su propio acceso
  if (id === admin.id && rol !== "ADMIN") return;

  const antes = await prisma.usuario.findUnique({ where: { id } });
  if (!antes || antes.rol === rol) return;

  await prisma.usuario.update({ where: { id }, data: { rol } });
  await registrar({
    actor: admin,
    accion: "CAMBIAR_ROL",
    entidad: "Usuario",
    entidadId: id,
    detalle: `Cambió el rol de "${antes.nombre}" de ${antes.rol} a ${rol}`,
  });
  revalidatePath("/usuarios");
}

export async function alternarActivo(formData: FormData) {
  const admin = await requireRole("ADMIN");
  if (modoDemo()) return;

  const id = Number(formData.get("id"));
  if (id === admin.id) return; // no puedes desactivarte a ti mismo

  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (!usuario) return;

  await prisma.usuario.update({ where: { id }, data: { activo: !usuario.activo } });
  await registrar({
    actor: admin,
    accion: usuario.activo ? "DESACTIVAR" : "ACTIVAR",
    entidad: "Usuario",
    entidadId: id,
    detalle: `${usuario.activo ? "Desactivó" : "Activó"} la cuenta de "${usuario.nombre}"`,
  });
  revalidatePath("/usuarios");
}

export async function cambiarPassword(formData: FormData) {
  const admin = await requireRole("ADMIN");
  if (modoDemo()) return; // en la demo nadie puede cambiar contraseñas

  const id = Number(formData.get("id"));
  const password = z.string().min(8).safeParse(formData.get("password"));
  if (!password.success) return;

  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (!usuario) return;

  await prisma.usuario.update({
    where: { id },
    data: {
      passwordHash: await bcrypt.hash(password.data, 10),
      sesionVersion: { increment: 1 }, // cierra las sesiones abiertas de esa persona
    },
  });
  // Nunca se guarda la contraseña, solo el hecho de que se cambió
  await registrar({
    actor: admin,
    accion: "CAMBIAR_CLAVE",
    entidad: "Usuario",
    entidadId: id,
    detalle: `Restableció la contraseña de "${usuario.nombre}"`,
  });
  revalidatePath("/usuarios");
}