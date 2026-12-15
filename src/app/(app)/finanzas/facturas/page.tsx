import Link from "next/link";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { cop } from "@/lib/format";
import { formatearNumeroFactura } from "@/lib/finanzas";
import {
  leerFiltrosFactura,
  paramsFactura,
  whereFactura,
  type ParamsFactura,
} from "@/lib/finanzas-filtros";
import { datosPagina } from "@/lib/paginacion";
import Paginacion from "@/components/Paginacion";
import TabsFinanzas from "@/components/TabsFinanzas";
import { emitirFactura } from "./actions";

export const dynamic = "force-dynamic";

const TAM = 15;
const fecha = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" });
const campo = "rounded-md border border-borde bg-white px-3 py-2 text-sm";

export default async function FacturasPage({
  searchParams,
}: {
  searchParams: Promise<ParamsFactura & { error?: string }>;
}) {
  await requireRole("ADMIN");
  const sp = await searchParams;

  const filtros = leerFiltrosFactura(sp);
  const where = whereFactura(filtros);
  const { q, ...otros } = paramsFactura(filtros);
  const hayFiltros = Boolean(q || filtros.estado || filtros.desdeTexto || filtros.hastaTexto);

  const total = await prisma.factura.count({ where });
  const { pagina, totalPaginas, skip, take } = datosPagina(total, sp.page, TAM);

  // Los totales cuentan solo facturas emitidas (a menos que se filtre por anuladas)
  const whereSumas = filtros.estado ? where : { ...where, estado: "EMITIDA" };

  const [facturas, sumas, porFacturar] = await Promise.all([
    prisma.factura.findMany({ where, orderBy: { numero: "desc" }, skip, take }),
    prisma.factura.aggregate({
      where: whereSumas,
      _sum: { subtotal: true, iva: true, total: true },
      _count: { _all: true },
    }),
    prisma.pedido.findMany({
      where: { estado: { in: ["PAGADO", "ENVIADO"] }, factura: { is: null } },
      orderBy: { creadoEn: "desc" },
      take: 10,
      include: { cliente: true, items: true },
    }),
  ]);

  const enlaceCSV = `/api/finanzas/export?${new URLSearchParams({ tipo: "facturas", ...paramsFactura(filtros) }).toString()}`;

  return (
    <div className="max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl sm:text-4xl">Finanzas</h1>
        <TabsFinanzas activa="facturas" />
      </header>

      {sp.error && (
        <p role="alert" className="rounded-md bg-alerta/10 px-4 py-3 text-sm text-alerta">
          {sp.error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { t: "Facturas", v: String(sumas._count._all) },
          { t: "Subtotal", v: cop.format(sumas._sum.subtotal ?? 0) },
          { t: "IVA", v: cop.format(sumas._sum.iva ?? 0) },
          { t: "Total facturado", v: cop.format(sumas._sum.total ?? 0) },
        ].map((d) => (
          <div key={d.t} className="rounded-2xl border border-borde bg-white p-5">
            <p className="text-sm text-suave">{d.t}</p>
            <p className="mt-1 font-display text-2xl font-semibold tracking-tight">{d.v}</p>
          </div>
        ))}
      </div>

      {porFacturar.length > 0 && (
        <section className="rounded-2xl border border-borde bg-white p-6">
          <h2 className="text-sm font-semibold">Pedidos pagados que aún no tienen factura</h2>
          <ul className="mt-4 divide-y divide-borde">
            {porFacturar.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <span>
                  <Link href={`/pedidos/${p.id}/comprobante`} className="font-medium hover:text-marca hover:underline">
                    Pedido #{p.id}
                  </Link>{" "}
                  · {p.cliente.nombre} ·{" "}
                  <strong>{cop.format(p.items.reduce((acc, it) => acc + it.cantidad * it.precio, 0))}</strong>
                </span>
                <form action={emitirFactura}>
                  <input type="hidden" name="pedidoId" value={p.id} />
                  <button className="rounded-md border border-borde bg-white px-3 py-1.5 font-medium hover:bg-papel">
                    Emitir factura
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Formulario GET: los filtros quedan en la URL */}
      <form className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-suave">Buscar</span>
          <input name="q" defaultValue={q} placeholder="N.º de factura o cliente" className={campo} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Estado</span>
          <select name="estado" defaultValue={filtros.estado ?? ""} className={campo}>
            <option value="">Todas</option>
            <option value="EMITIDA">Emitidas</option>
            <option value="ANULADA">Anuladas</option>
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
          <Link href="/finanzas/facturas" className="py-2 text-sm text-marca hover:underline">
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
          {hayFiltros ? "No hay facturas con esos filtros." : "Todavía no has emitido facturas."}
        </p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-borde bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-borde bg-papel/60">
                <tr>
                  <th className="px-5 py-3 font-semibold">Factura</th>
                  <th className="px-5 py-3 font-semibold">Fecha</th>
                  <th className="px-5 py-3 font-semibold">Cliente</th>
                  <th className="px-5 py-3 font-semibold">Pedido</th>
                  <th className="px-5 py-3 text-right font-semibold">Subtotal</th>
                  <th className="px-5 py-3 text-right font-semibold">IVA</th>
                  <th className="px-5 py-3 text-right font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody>
                {facturas.map((f) => (
                  <tr key={f.id} className="border-b border-borde last:border-0">
                    <td className="px-5 py-4 font-medium">
                      <Link href={`/finanzas/facturas/${f.id}`} className="text-marca hover:underline">
                        {formatearNumeroFactura(f.numero)}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-suave">{fecha.format(f.fecha)}</td>
                    <td className="px-5 py-4">{f.clienteNombre}</td>
                    <td className="px-5 py-4">#{f.pedidoId}</td>
                    <td className="px-5 py-4 text-right">{cop.format(f.subtotal)}</td>
                    <td className="px-5 py-4 text-right">{cop.format(f.iva)}</td>
                    <td className="px-5 py-4 text-right font-semibold">{cop.format(f.total)}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          f.estado === "EMITIDA" ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"
                        }`}
                      >
                        {f.estado === "EMITIDA" ? "Emitida" : "Anulada"}
                      </span>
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
            basePath="/finanzas/facturas"
            q={q}
            extra={otros}
          />
        </>
      )}
    </div>
  );
}