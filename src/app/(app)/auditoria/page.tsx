import { contiene } from "@/lib/busqueda";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { ENTIDADES } from "@/lib/auditoria";
import { datosPagina, leerBusqueda } from "@/lib/paginacion";
import Paginacion from "@/components/Paginacion";

export const dynamic = "force-dynamic";

const TAM = 20;

const colorAccion: Record<string, string> = {
  CREAR: "bg-emerald-100 text-emerald-900",
  EDITAR: "bg-sky-100 text-sky-900",
  CAMBIAR_ESTADO: "bg-sky-100 text-sky-900",
  CAMBIAR_ROL: "bg-sky-100 text-sky-900",
  CAMBIAR_CLAVE: "bg-sky-100 text-sky-900",
  ANULAR: "bg-red-100 text-red-900",
  ACTIVAR: "bg-emerald-100 text-emerald-900",
  DESACTIVAR: "bg-amber-100 text-amber-900",
  ELIMINAR: "bg-red-100 text-red-900",
  LOGIN: "bg-stone-200 text-stone-700",
  LOGIN_FALLIDO: "bg-amber-100 text-amber-900",
  CERRAR_SESIONES: "bg-amber-100 text-amber-900",
};

const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "short", timeStyle: "short" });

export default async function AuditoriaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; entidad?: string; page?: string }>;
}) {
  await requireRole("ADMIN");
  const sp = await searchParams;
  const q = leerBusqueda(sp.q);
  const entidad = ENTIDADES.find((e) => e === sp.entidad);

  const where = {
    ...(entidad ? { entidad } : {}),
    ...(q ? { OR: [{ usuarioNombre: contiene(q) }, { detalle: contiene(q) }] } : {}),
  };

  const total = await prisma.auditoria.count({ where });
  const { pagina, totalPaginas, skip, take } = datosPagina(total, sp.page, TAM);
  const registros = await prisma.auditoria.findMany({
    where,
    orderBy: { creadoEn: "desc" },
    skip,
    take,
  });

  return (
    <section className="max-w-7xl">
      <h1 className="mb-1 text-2xl font-semibold">Auditoría</h1>
      <p className="mb-6 text-sm text-tinta/70">
        Registro de quién hizo qué y cuándo. Los registros no se pueden editar ni eliminar.
      </p>

      {/* Formulario GET: al enviarlo, los filtros quedan en la URL (no necesita JavaScript) */}
      <form className="mb-4 flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-tinta/70">Buscar</span>
          <input
            name="q"
            defaultValue={q}
            placeholder="Usuario o detalle"
            className="rounded-md border border-borde bg-white px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-tinta/70">Sobre</span>
          <select
            name="entidad"
            defaultValue={entidad ?? ""}
            className="rounded-md border border-borde bg-white px-3 py-2 text-sm"
          >
            <option value="">Todo</option>
            {ENTIDADES.map((e) => (
              <option key={e} value={e}>
                {e}
              </option>
            ))}
          </select>
        </label>
        <button className="rounded-md bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro">
          Filtrar
        </button>
        {(q || entidad) && (
          <Link href="/auditoria" className="py-2 text-sm text-marca hover:underline">
            Limpiar filtros
          </Link>
        )}
      </form>

      {total === 0 ? (
        <p className="text-sm text-tinta/70">
          {q || entidad ? "No hay registros con esos filtros." : "Todavía no hay actividad registrada."}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-borde bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borde bg-papel">
                <tr>
                  <th className="px-4 py-3 font-medium">Fecha</th>
                  <th className="px-4 py-3 font-medium">Usuario</th>
                  <th className="px-4 py-3 font-medium">Acción</th>
                  <th className="px-4 py-3 font-medium">Sobre</th>
                  <th className="px-4 py-3 font-medium">Detalle</th>
                </tr>
              </thead>
              <tbody>
                {registros.map((r) => (
                  <tr key={r.id} className="border-b border-borde align-top last:border-0">
                    <td className="whitespace-nowrap px-4 py-3 text-tinta/70">{fecha.format(r.creadoEn)}</td>
                    <td className="px-4 py-3">{r.usuarioNombre}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${
                          colorAccion[r.accion] ?? "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {r.accion.replace("_", " ").toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {r.entidad}
                      {r.entidadId ? ` #${r.entidadId}` : ""}
                    </td>
                    <td className="px-4 py-3">{r.detalle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion
            pagina={pagina}
            totalPaginas={totalPaginas}
            total={total}
            tamPagina={TAM}
            basePath="/auditoria"
            q={q}
            extra={{ entidad }}
          />
        </>
      )}
    </section>
  );
}