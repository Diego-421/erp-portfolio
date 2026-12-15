import { contiene } from "@/lib/busqueda";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { cop } from "@/lib/format";
import { datosPagina, leerBusqueda, TAM_PAGINA } from "@/lib/paginacion";
import Buscador from "@/components/Buscador";
import Paginacion from "@/components/Paginacion";
import ConfirmButton from "@/components/ConfirmButton";
import { eliminarProducto } from "./actions";

export const dynamic = "force-dynamic";

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; q?: string; page?: string }>;
}) {
  const usuario = await requireUser();
  const sp = await searchParams;
  const esAdmin = usuario.rol === "ADMIN";
  const q = leerBusqueda(sp.q);

  const where = q ? { OR: [{ nombre: contiene(q) }, { sku: contiene(q) }] } : {};

  const total = await prisma.producto.count({ where });
  const { pagina, totalPaginas, skip, take } = datosPagina(total, sp.page);
  const productos = await prisma.producto.findMany({
    where,
    orderBy: { nombre: "asc" },
    skip,
    take,
  });

  return (
    <section className="max-w-7xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Productos</h1>
        {esAdmin && (
          <Link
            href="/productos/nuevo"
            className="rounded-md bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro"
          >
            Nuevo producto
          </Link>
        )}
      </div>

      {sp.error && (
        <p
          role="alert"
          className="mb-4 rounded-md border border-alerta/30 bg-alerta/10 px-4 py-3 text-sm text-alerta"
        >
          {sp.error}
        </p>
      )}

      <div className="mb-4">
        <Buscador placeholder="Buscar por nombre o SKU" />
      </div>

      {total === 0 ? (
        <p className="text-sm text-tinta/70">
          {q
            ? `No hay productos que coincidan con “${q}”.`
            : `Todavía no hay productos.${esAdmin ? " Crea el primero con “Nuevo producto”." : ""}`}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-borde bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borde bg-papel">
                <tr>
                  <th className="px-4 py-3 font-medium">Producto</th>
                  <th className="px-4 py-3 font-medium">SKU</th>
                  <th className="px-4 py-3 font-medium">Precio</th>
                  <th className="px-4 py-3 font-medium">Stock</th>
                  {esAdmin && <th className="px-4 py-3" />}
                </tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr key={p.id} className="border-b border-borde last:border-0">
                    <td className="px-4 py-3">{p.nombre}</td>
                    <td className="px-4 py-3">{p.sku}</td>
                    <td className="px-4 py-3">{cop.format(p.precio)}</td>
                    <td className={`px-4 py-3 ${p.stock < 10 ? "font-medium text-alerta" : ""}`}>
                      {p.stock}
                    </td>
                    {esAdmin && (
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-4">
                          <Link href={`/productos/${p.id}/editar`} className="text-marca hover:underline">
                            Editar
                          </Link>
                          <form action={eliminarProducto}>
                            <input type="hidden" name="id" value={p.id} />
                            <ConfirmButton
                              mensaje={`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`}
                              className="text-alerta hover:underline"
                            >
                              Eliminar
                            </ConfirmButton>
                          </form>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion
            pagina={pagina}
            totalPaginas={totalPaginas}
            total={total}
            tamPagina={TAM_PAGINA}
            basePath="/productos"
            q={q}
          />
        </>
      )}
    </section>
  );
}