import { requireRole } from "@/lib/auth";
import ProductoForm from "../ProductoForm";

export default async function NuevoProductoPage() {
  await requireRole("ADMIN");

  return (
    <section className="max-w-xl">
      <h1 className="mb-6 text-2xl font-semibold">Nuevo producto</h1>
      <ProductoForm />
    </section>
  );
}