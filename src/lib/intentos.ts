import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { evaluarBloqueo, VENTANA_MINUTOS } from "@/lib/limite";

export type ReglaLimite = { clave: string; maximo: number };

/** IP de quien hace la petición. Detrás de un proveedor como Vercel llega en x-forwarded-for. */
export async function ipDelCliente() {
  const h = await headers();
  const reenviada = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return reenviada || h.get("x-real-ip") || "desconocida";
}

/** ¿Alguna de las reglas está agotada? Devuelve cuántos segundos falta para poder reintentar. */
export async function revisarLimite(reglas: ReglaLimite[]) {
  const ahora = new Date();
  const desde = new Date(ahora.getTime() - VENTANA_MINUTOS * 60_000);

  const intentos = await prisma.intentoLogin.findMany({
    where: { clave: { in: reglas.map((r) => r.clave) }, creadoEn: { gt: desde } },
    select: { clave: true, creadoEn: true },
  });

  let segundos = 0;
  for (const regla of reglas) {
    const fechas = intentos.filter((i) => i.clave === regla.clave).map((i) => i.creadoEn);
    const r = evaluarBloqueo(fechas, ahora, regla.maximo);
    if (r.bloqueado) segundos = Math.max(segundos, r.reintentarEnSegundos);
  }
  return { bloqueado: segundos > 0, segundos };
}

export async function registrarIntentos(claves: string[]) {
  await prisma.intentoLogin.createMany({ data: claves.map((clave) => ({ clave })) });
  // Limpieza oportunista: no se guardan intentos de más de un día
  await prisma.intentoLogin.deleteMany({
    where: { creadoEn: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
  });
}

export async function limpiarIntentos(clave: string) {
  await prisma.intentoLogin.deleteMany({ where: { clave } });
}