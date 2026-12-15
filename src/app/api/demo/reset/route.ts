import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { modoDemo } from "@/lib/demo";
import { reiniciarDemo } from "@/lib/demo-datos";

export const maxDuration = 60;

// Vercel Cron llama a esta ruta con "Authorization: Bearer <CRON_SECRET>"
export async function GET(request: NextRequest) {
  if (!modoDemo()) return NextResponse.json({ error: "No disponible" }, { status: 404 });

  const secreto = process.env.CRON_SECRET;
  if (!secreto || request.headers.get("authorization") !== `Bearer ${secreto}`) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { resumen } = await reiniciarDemo(prisma);
  return NextResponse.json({ ok: true, ...resumen });
}