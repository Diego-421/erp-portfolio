"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { borrarSesion, crearSesion } from "@/lib/session";
import { registrar } from "@/lib/auditoria";
import { ipDelCliente, limpiarIntentos, registrarIntentos, revisarLimite } from "@/lib/intentos";
import { MAX_INTENTOS_CORREO, MAX_INTENTOS_IP, mensajeBloqueo } from "@/lib/limite";
import { modoDemo } from "@/lib/demo";

export type EstadoLogin = { error?: string };

const esquema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

// Se compara contra este hash cuando el correo no existe, para que el tiempo de respuesta
// no revele qué correos están registrados.
const HASH_FALSO = bcrypt.hashSync("no-es-un-usuario-real", 10);

export async function iniciarSesion(_prev: EstadoLogin, formData: FormData): Promise<EstadoLogin> {
  const datos = esquema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!datos.success) return { error: "Ingresa un correo y una contraseña válidos" };

  const email = datos.data.email.toLowerCase();
  const ip = await ipDelCliente();
  const claveCorreo = `correo:${email}`;

    // En la demo el límite es solo por IP: si no, alguien podría bloquear las cuentas demo para todos
  const limite = await revisarLimite([
    ...(modoDemo() ? [] : [{ clave: claveCorreo, maximo: MAX_INTENTOS_CORREO }]),
    { clave: `ip:${ip}`, maximo: MAX_INTENTOS_IP },
  ]);
  if (limite.bloqueado) return { error: mensajeBloqueo(limite.segundos) };

  const usuario = await prisma.usuario.findUnique({ where: { email } });
  const coincide = await bcrypt.compare(datos.data.password, usuario?.passwordHash ?? HASH_FALSO);

  // Mismo mensaje si el correo no existe, la clave está mal o la cuenta está desactivada
  if (!usuario || !usuario.activo || !coincide) {
    await registrarIntentos(modoDemo() ? [`ip:${ip}`] : [claveCorreo, `ip:${ip}`]);
    await registrar({
      actor: { nombre: email },
      accion: "LOGIN_FALLIDO",
      entidad: "Acceso",
      detalle: usuario && !usuario.activo ? "Intento con una cuenta desactivada" : "Credenciales incorrectas",
    });
    return { error: "Correo o contraseña incorrectos" };
  }

  await limpiarIntentos(claveCorreo);
  await crearSesion(usuario.id, usuario.sesionVersion);
  await registrar({ actor: usuario, accion: "LOGIN", entidad: "Acceso", detalle: "Inició sesión" });
  redirect("/");
}

export async function cerrarSesionAction() {
  await borrarSesion();
  redirect("/login");
}