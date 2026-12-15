import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { usuarioActual } from "@/lib/auth";
import { construirWhere, leerFiltros } from "@/lib/filtrosPedidos";
import { aCSV } from "@/lib/csv";
import { aTexto, aTextoConHora } from "@/lib/fechas";

const LIMITE = 5000; // protección: nunca exporta más de 5.000 pedidos de una vez

export async function GET(request: NextRequest) {
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  // Mismos filtros que ve el usuario en pantalla (pero de todas las páginas)
  const filtros = leerFiltros(Object.fromEntries(request.nextUrl.searchParams));

  const pedidos = await prisma.pedido.findMany({
    where: construirWhere(filtros),
    orderBy: { creadoEn: "desc" },
    take: LIMITE,
    include: { cliente: true, items: { include: { producto: true } } },
  });

  const encabezado = [
    "N.º pedido",
    "Fecha",
    "Cliente",
    "Correo",
    "Estado",
    "Unidades",
    "Total (COP)",
    "Productos",
  ];

  const filas = pedidos.map((p) => [
    p.id,
    aTextoConHora(p.creadoEn),
    p.cliente.nombre,
    p.cliente.email,
    p.estado,
    p.items.reduce((acc, it) => acc + it.cantidad, 0),
    p.items.reduce((acc, it) => acc + it.cantidad * it.precio, 0),
    p.items.map((it) => `${it.cantidad} × ${it.producto.nombre}`).join(" | "),
  ]);

  return new NextResponse(aCSV([encabezado, ...filas]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pedidos-${aTexto(new Date())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}