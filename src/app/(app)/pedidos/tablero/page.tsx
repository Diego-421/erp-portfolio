import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { ESTADOS } from "@/lib/pedidos";
import type { Columna } from "@/lib/tablero";
import TabsPedidos from "@/components/TabsPedidos";
import Tablero from "./Tablero";

export const dynamic = "force-dynamic";

const LIMITE = 40; // tarjetas por columna (las más recientes)

export default async function TableroPage() {
  const usuario = await requireUser();

  const [conteos, ...listas] = await Promise.all([
    prisma.pedido.groupBy({ by: ["estado"], _count: { _all: true } }),
    ...ESTADOS.map((estado) =>
      prisma.pedido.findMany({
        where: { estado },
        orderBy: [{ actualizadoEn: "desc" }, { id: "desc" }],
        take: LIMITE,
        include: { cliente: true, items: { include: { producto: true } } },
      })
    ),
  ]);

  const columnas: Columna[] = ESTADOS.map((estado, i) => ({
    estado,
    total: conteos.find((c) => c.estado === estado)?._count._all ?? 0,
    tarjetas: listas[i].map((p) => ({
      id: p.id,
      clienteId: p.clienteId,
      cliente: p.cliente.nombre,
      total: p.items.reduce((acc, it) => acc + it.cantidad * it.precio, 0),
      unidades: p.items.reduce((acc, it) => acc + it.cantidad, 0),
      productos: p.items.map((it) => `${it.cantidad} × ${it.producto.nombre}`),
      fecha: p.creadoEn.toLocaleDateString("es-CO"),
    })),
  }));

  return (
    <section className="max-w-[90rem]">
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-3xl">Pedidos</h1>
        <Link
          href="/pedidos/nuevo"
          className="inline-flex items-center gap-2 rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro"
        >
          <Plus size={16} aria-hidden /> Nuevo pedido
        </Link>
      </div>

      <div className="mb-5">
        <TabsPedidos activa="tablero" />
      </div>

      <Tablero columnas={columnas} rol={usuario.rol}  />
    </section>
  );
}