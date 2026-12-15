import { contiene } from "@/lib/busqueda";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { usuarioActual } from "@/lib/auth";
import { cop } from "@/lib/format";
import { leerBusqueda } from "@/lib/paginacion";

type Resultado = { tipo: string; titulo: string; detalle: string; href: string };

// Alimenta la paleta de comandos (Ctrl+K): clientes, productos y pedidos por número
export async function GET(request: NextRequest) {
  const usuario = await usuarioActual();
  if (!usuario) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const q = leerBusqueda(request.nextUrl.searchParams.get("q") ?? "");
  if (q.length < 2) return NextResponse.json([] satisfies Resultado[]);

  const numero = Number(q.replace("#", ""));
  const buscaPedido = Number.isInteger(numero) && numero > 0;

  const [clientes, productos, pedidos] = await Promise.all([
    prisma.cliente.findMany({
      where: { OR: [{ nombre: contiene(q) }, { email: contiene(q) }, { empresa: contiene(q) }] },
      orderBy: { nombre: "asc" },
      take: 5,
    }),
    prisma.producto.findMany({
      where: { OR: [{ nombre: contiene(q) }, { sku: contiene(q) }] },
      orderBy: { nombre: "asc" },
      take: 5,
    }),
    buscaPedido
      ? prisma.pedido.findMany({ where: { id: numero }, include: { cliente: true }, take: 1 })
      : Promise.resolve([]),
  ]);

  const resultados: Resultado[] = [
    ...clientes.map((c) => ({
      tipo: "Clientes",
      titulo: c.nombre,
      detalle: c.empresa ? `${c.email} · ${c.empresa}` : c.email,
      href: `/clientes/${c.id}`,
    })),
    ...productos.map((p) => ({
      tipo: "Productos",
      titulo: p.nombre,
      detalle: `${p.sku} · ${cop.format(p.precio)} · stock ${p.stock}`,
      href: `/productos?q=${encodeURIComponent(p.sku)}`,
    })),
    ...pedidos.map((p) => ({
      tipo: "Pedidos",
      titulo: `Pedido #${p.id}`,
      detalle: `${p.cliente.nombre} · ${p.estado.toLowerCase()}`,
      href: `/pedidos?q=${encodeURIComponent(`#${p.id}`)}`,
    })),
  ];

  return NextResponse.json(resultados);
}