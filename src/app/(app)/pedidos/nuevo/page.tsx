import { prisma } from "@/lib/prisma";
import PedidoForm from "./PedidoForm";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NuevoPedidoPage({
  searchParams,
}: {
  searchParams: Promise<{ cliente?: string }>;
}) {
  await requireUser();
  const { cliente } = await searchParams;

  const [clientes, productos] = await Promise.all([
    prisma.cliente.findMany({ orderBy: { nombre: "asc" }, select: { id: true, nombre: true } }),
    prisma.producto.findMany({
      where: { stock: { gt: 0 } },
      orderBy: { nombre: "asc" },
      select: { id: true, nombre: true, precio: true, stock: true },
    }),
  ]);

  const clienteInicial = clientes.find((c) => String(c.id) === cliente)?.id;

  return (
    <section className="max-w-3xl">
      <h1 className="mb-6 text-2xl font-semibold">Nuevo pedido</h1>
      <PedidoForm
        clientes={clientes}
        productos={productos}
        clienteInicial={clienteInicial}
      />
    </section>
  );
}