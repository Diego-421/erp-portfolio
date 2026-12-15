"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { modoDemo } from "@/lib/demo";
import { reiniciarDemo } from "@/lib/demo-datos";
import { crearSesion } from "@/lib/session";

export async function restablecerDemo() {
  await requireRole("ADMIN");
  if (!modoDemo()) return;

  const { adminId } = await reiniciarDemo(prisma);
  await crearSesion(adminId, 0); // quien lo pulsó sigue dentro, con el administrador nuevo
  redirect("/");
}