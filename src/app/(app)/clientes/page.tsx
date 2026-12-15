import { contiene } from "@/lib/busqueda";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { datosPagina, leerBusqueda, TAM_PAGINA } from "@/lib/paginacion";
import Buscador from "@/components/Buscador";
import Paginacion from "@/components/Paginacion";
import ConfirmButton from "@/components/ConfirmButton";
import { eliminarCliente } from "./actions";
import ClienteForm from "./ClienteForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const usuario = await requireUser();
  const sp = await searchParams;
  const q = leerBusqueda(sp.q);

  const where = q
    ? {
        OR: [
          { nombre: contiene(q) },
          { email: contiene(q) },
          { empresa: contiene(q) },
        ],
      }
    : {};

  const total = await prisma.cliente.count({ where });
  const { pagina, totalPaginas, skip, take } = datosPagina(total, sp.page);
  const clientes = await prisma.cliente.findMany({
    where,
    orderBy: { creadoEn: "desc" },
    skip,
    take,
  });

  return (
    <section className="max-w-7xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">Clientes</h1>
        <Link
          href="/clientes/inactivos"
          className="rounded-md border border-borde bg-white px-4 py-2.5 text-sm font-medium hover:bg-papel"
        >
          Clientes inactivos
        </Link>
      </div>
      <ClienteForm />
      <div className="mb-4">
        <Buscador placeholder="Buscar por nombre, correo o empresa" />
      </div>

      {total === 0 ? (
        <p className="text-sm text-tinta/70">
          {q
            ? `No hay clientes que coincidan con “${q}”.`
            : "Todavía no hay clientes. Agrega el primero con el formulario."}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-borde bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borde bg-papel">
                <tr>
                  <th className="px-4 py-3 font-medium">Nombre</th>
                  <th className="px-4 py-3 font-medium">Correo</th>
                  <th className="px-4 py-3 font-medium">Empresa</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {clientes.map((c) => (
                  <tr key={c.id} className="border-b border-borde last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/clientes/${c.id}`} className="font-medium text-marca hover:underline">
                        {c.nombre}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{c.email}</td>
                    <td className="px-4 py-3">{c.empresa ?? "—"}</td>
                    <td className="px-4 py-3 text-right">
                      {usuario.rol === "ADMIN" && (
                        <form action={eliminarCliente}>
                          <input type="hidden" name="id" value={c.id} />
                          <ConfirmButton
                            mensaje={`¿Eliminar a "${c.nombre}"?`}
                            className="text-alerta hover:underline"
                          >
                            Eliminar
                          </ConfirmButton>
                        </form>
                      )}
                    </td>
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
            basePath="/clientes"
            q={q}
          />
        </>
      )}
    </section>
  );
}