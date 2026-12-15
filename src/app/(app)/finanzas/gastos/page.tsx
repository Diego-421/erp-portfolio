import Link from "next/link";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { cop } from "@/lib/format";
import { aTexto } from "@/lib/fechas";
import { CATEGORIAS_GASTO, nombreCategoria } from "@/lib/finanzas";
import { leerFiltrosGasto, paramsGasto, whereGasto, type ParamsGasto } from "@/lib/finanzas-filtros";
import { datosPagina } from "@/lib/paginacion";
import ConfirmButton from "@/components/ConfirmButton";
import Paginacion from "@/components/Paginacion";
import TabsFinanzas from "@/components/TabsFinanzas";
import { eliminarGasto } from "./actions";
import GastoForm from "./GastoForm";

export const dynamic = "force-dynamic";

const TAM = 15;
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" });
const campo = "rounded-md border border-borde bg-white px-3 py-2 text-sm";

export default async function GastosPage({ searchParams }: { searchParams: Promise<ParamsGasto> }) {
  await requireRole("ADMIN");
  const sp = await searchParams;

  const filtros = leerFiltrosGasto(sp);
  const where = whereGasto(filtros);
  const { q, ...otros } = paramsGasto(filtros);
  const hayFiltros = Boolean(q || filtros.categoria || filtros.desdeTexto || filtros.hastaTexto);

  const total = await prisma.gasto.count({ where });
  const { pagina, totalPaginas, skip, take } = datosPagina(total, sp.page, TAM);
  const [gastos, suma] = await Promise.all([
    prisma.gasto.findMany({ where, orderBy: [{ fecha: "desc" }, { id: "desc" }], skip, take }),
    prisma.gasto.aggregate({ where, _sum: { monto: true } }),
  ]);

  const enlaceCSV = `/api/finanzas/export?${new URLSearchParams({ tipo: "gastos", ...paramsGasto(filtros) }).toString()}`;

  return (
    <div className="max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">Finanzas</h1>
        <TabsFinanzas activa="gastos" />
      </header>

      <GastoForm hoy={aTexto(new Date())} />

      {/* Formulario GET: los filtros quedan en la URL */}
      <form className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-suave">Buscar</span>
          <input name="q" defaultValue={q} placeholder="Concepto o proveedor" className={campo} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Categoría</span>
          <select name="categoria" defaultValue={filtros.categoria ?? ""} className={campo}>
            <option value="">Todas</option>
            {CATEGORIAS_GASTO.map((c) => (
              <option key={c.clave} value={c.clave}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Desde</span>
          <input type="date" name="desde" defaultValue={filtros.desdeTexto} className={campo} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Hasta</span>
          <input type="date" name="hasta" defaultValue={filtros.hastaTexto} className={campo} />
        </label>
        <button className="rounded-md bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro">
          Filtrar
        </button>
        {hayFiltros && (
          <Link href="/finanzas/gastos" className="py-2 text-sm text-marca hover:underline">
            Limpiar filtros
          </Link>
        )}
        <a
          href={enlaceCSV}
          className="ml-auto inline-flex items-center gap-2 rounded-md border border-borde bg-white px-3 py-2 text-sm hover:bg-papel"
        >
          <Download size={16} aria-hidden /> Exportar CSV
        </a>
      </form>

      {total === 0 ? (
        <p className="text-suave">
          {hayFiltros ? "No hay gastos con esos filtros." : "Todavía no has registrado gastos."}
        </p>
      ) : (
        <>
          <p className="text-sm">
            <strong>{total}</strong> {total === 1 ? "gasto" : "gastos"} · Total:{" "}
            <strong>{cop.format(suma._sum.monto ?? 0)}</strong>
          </p>

          <div className="overflow-x-auto rounded-2xl border border-borde bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borde bg-papel/60">
                <tr>
                  <th className="px-5 py-3 font-semibold">Fecha</th>
                  <th className="px-5 py-3 font-semibold">Concepto</th>
                  <th className="px-5 py-3 font-semibold">Categoría</th>
                  <th className="px-5 py-3 font-semibold">Proveedor</th>
                  <th className="px-5 py-3 text-right font-semibold">Monto</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                {gastos.map((g) => (
                  <tr key={g.id} className="border-b border-borde last:border-0">
                    <td className="whitespace-nowrap px-5 py-4 text-suave">{fecha.format(g.fecha)}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium">{g.concepto}</p>
                      {g.notas && <p className="text-xs text-suave">{g.notas}</p>}
                    </td>
                    <td className="px-5 py-4">{nombreCategoria(g.categoria)}</td>
                    <td className="px-5 py-4 text-suave">{g.proveedor ?? "—"}</td>
                    <td className="px-5 py-4 text-right font-semibold">{cop.format(g.monto)}</td>
                    <td className="px-5 py-4 text-right">
                      <form action={eliminarGasto}>
                        <input type="hidden" name="id" value={g.id} />
                        <ConfirmButton
                          mensaje={`¿Eliminar el gasto "${g.concepto}"?`}
                          className="text-alerta hover:underline"
                        >
                          Eliminar
                        </ConfirmButton>
                      </form>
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
            tamPagina={TAM}
            basePath="/finanzas/gastos"
            q={q}
            extra={otros}
          />
        </>
      )}
    </div>
  );
}