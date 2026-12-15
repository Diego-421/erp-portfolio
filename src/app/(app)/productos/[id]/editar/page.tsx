import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import ProductoForm from "../../ProductoForm";

export const dynamic = "force-dynamic";

export default async function EditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN");

  const { id } = await params;
  const numero = Number(id);
  if (!Number.isInteger(numero)) notFound();

  const producto = await prisma.producto.findUnique({ where: { id: numero } });
  if (!producto) notFound();

  return (
    <section className="max-w-xl">
      <h1 className="mb-6 text-2xl font-semibold">Editar producto</h1>
      <ProductoForm producto={producto} />
    </section>
  );
}