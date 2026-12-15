import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { usuarioActual } from "@/lib/auth";

export async function GET() {
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const clientes = await prisma.cliente.findMany({ orderBy: { creadoEn: "desc" } });
  return NextResponse.json(clientes);
}