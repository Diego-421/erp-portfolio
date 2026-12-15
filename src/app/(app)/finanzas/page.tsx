import Link from "next/link";
import { Clock, Download, Receipt, TrendingUp, Wallet, type LucideIcon } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { cop } from "@/lib/format";
import { obtenerFinanzas } from "@/lib/finanzas-datos";
import { IVA_PORCENTAJE } from "@/lib/negocio";
import Pulso from "@/components/Pulso";
import TabsFinanzas from "@/components/TabsFinanzas";
import ParticipacionChart from "@/components/analisis/ParticipacionChart";
import FlujoChart from "@/components/finanzas/FlujoChart";

export const dynamic = "force-dynamic";

function Dato({
  icono: Icono,
  titulo,
  valor,
  nota,
}: {
  icono: LucideIcon;
  titulo: string;
  valor: string;
  nota?: string;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-borde bg-white p-5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-marca/10 text-marca">
        <Icono size={22} aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-suave">{titulo}</p>
        <p className="truncate font-display text-xl font-semibold tracking-tight">{valor}</p>
        {nota && <p className="text-xs text-suave">{nota}</p>}
      </div>
    </div>
  );
}

export default async function FinanzasPage({ searchParams }: { searchParams: Promise<{ meses?: string }> }) {
  await requireRole("ADMIN");

  const { meses: pedido } = await searchParams;
  const meses = [3, 6, 12].find((m) => String(m) === pedido) ?? 6;
  const f = await obtenerFinanzas(meses);
  const t = f.totales;

  // Las 5 categorías más grandes; el resto se agrupa en "Otros"
  const principales = f.categorias.slice(0, 5);
  const resto = f.categorias.slice(5);
  const porciones = [
    ...principales.map((c) => ({
      nombre: c.nombre,
      valor: c.total,
      porcentaje: c.porcentaje,
      etiqueta: cop.format(c.total),
    })),
    ...(resto.length > 0
      ? [
          {
            nombre: "Otros",
            valor: resto.reduce((acc, c) => acc + c.total, 0),
            porcentaje: resto.reduce((acc, c) => acc + c.porcentaje, 0),
            etiqueta: cop.format(resto.reduce((acc, c) => acc + c.total, 0)),
          },
        ]
      : []),
  ];

  const base = "rounded-md px-3.5 py-2 text-sm font-medium transition-colors";
  const si = "bg-white text-marca shadow-sm";
  const no = "text-suave hover:text-tinta";

  return (
    <div className="max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Finanzas</h1>
          <p className="mt-1 text-sm text-suave">
            Ingresos cobrados (pedidos pagados o enviados) menos gastos. Los precios incluyen IVA ({IVA_PORCENTAJE} %).
          </p>
        </div>
        <TabsFinanzas activa="resumen" />
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Periodo" className="inline-flex gap-1 rounded-lg border border-borde bg-papel/60 p-1">
          {[3, 6, 12].map((m) => (
            <Link
              key={m}
              href={`/finanzas?meses=${m}`}
              aria-current={meses === m ? "page" : undefined}
              className={`${base} ${meses === m ? si : no}`}
            >
              {m} meses
            </Link>
          ))}
        </nav>
        <a
          href={`/api/finanzas/export?tipo=resumen&meses=${meses}`}
          className="inline-flex items-center gap-2 rounded-md border border-borde bg-white px-3 py-2 text-sm hover:bg-papel"
        >
          <Download size={16} aria-hidden /> Exportar reporte (CSV)
        </a>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Dato
          icono={Wallet}
          titulo="Ingresos cobrados"
          valor={cop.format(t.ingresos)}
          nota={`IVA incluido: ${cop.format(t.iva)}`}
        />
        <Dato icono={Receipt} titulo="Gastos" valor={cop.format(t.gastos)} />
        <Dato
          icono={TrendingUp}
          titulo="Utilidad"
          valor={cop.format(t.utilidad)}
          nota={t.margen === null ? "Sin ingresos en el periodo" : `Margen: ${t.margen.toFixed(0)} %`}
        />
        <Dato
          icono={Clock}
          titulo="Por cobrar"
          valor={cop.format(f.porCobrarTotal)}
          nota={`${f.porCobrarCantidad} pedidos pendientes`}
        />
      </div>

      <section className="rounded-2xl border border-borde bg-white p-6">
        <h2 className="mb-4 text-sm font-semibold">Ingresos, gastos y utilidad por mes</h2>
        <FlujoChart
          datos={f.mensual.map((m) => ({
            etiqueta: m.etiqueta,
            ingresosNetos: m.ingresosNetos,
            gastos: m.gastos,
            utilidad: m.utilidad,
          }))}
        />
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-borde bg-white p-6 lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold">Gastos por categoría</h2>
          {porciones.length === 0 ? (
            <p className="py-6 text-sm text-suave">
              Aún no hay gastos en el periodo.{" "}
              <Link href="/finanzas/gastos" className="font-medium text-marca hover:underline">
                Registra el primero
              </Link>
              .
            </p>
          ) : (
            <ParticipacionChart datos={porciones} centro={{ valor: cop.format(t.gastos), texto: "en gastos" }} />
          )}
        </section>

        <section className="rounded-2xl border border-borde bg-white p-6">
          <h2 className="mb-1 text-sm font-semibold">Cuentas por cobrar</h2>
          <p className="mb-4 text-xs text-suave">Pedidos pendientes según su antigüedad.</p>
          <ul className="space-y-4">
            {f.porCobrar.map((tramo, i) => (
              <li key={tramo.etiqueta} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2.5">
                  {i === 2 && tramo.cantidad > 0 && <Pulso />}
                  <span>
                    {tramo.etiqueta}
                    <span className="block text-xs text-suave">{tramo.cantidad} pedidos</span>
                  </span>
                </span>
                <span className="font-semibold">{cop.format(tramo.total)}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/pedidos?estado=PENDIENTE"
            className="mt-5 inline-block text-sm font-medium text-marca hover:underline"
          >
            Ver pedidos pendientes
          </Link>
        </section>
      </div>

      <section className="rounded-2xl border border-borde bg-white">
        <h2 className="px-6 pt-6 text-sm font-semibold">Estado de resultados por mes</h2>
        <div className="overflow-x-auto">
          <table className="mt-4 w-full text-left text-sm">
            <thead className="border-y border-borde bg-papel/60">
              <tr>
                <th className="px-6 py-3 font-semibold">Mes</th>
                <th className="px-6 py-3 text-right font-semibold">Ingresos netos</th>
                <th className="px-6 py-3 text-right font-semibold">Gastos</th>
                <th className="px-6 py-3 text-right font-semibold">Utilidad</th>
                <th className="px-6 py-3 text-right font-semibold">Margen</th>
              </tr>
            </thead>
            <tbody>
              {f.mensual.map((m) => (
                <tr key={m.clave} className="border-b border-borde">
                  <td className="px-6 py-3 font-medium capitalize">{m.etiqueta}</td>
                  <td className="px-6 py-3 text-right">{cop.format(m.ingresosNetos)}</td>
                  <td className="px-6 py-3 text-right">{cop.format(m.gastos)}</td>
                  <td className={`px-6 py-3 text-right font-semibold ${m.utilidad < 0 ? "text-alerta" : ""}`}>
                    {cop.format(m.utilidad)}
                  </td>
                  <td className="px-6 py-3 text-right text-suave">
                    {m.margen === null ? "—" : `${m.margen.toFixed(0)} %`}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="px-6 py-3">Total</td>
                <td className="px-6 py-3 text-right">{cop.format(t.ingresosNetos)}</td>
                <td className="px-6 py-3 text-right">{cop.format(t.gastos)}</td>
                <td className={`px-6 py-3 text-right ${t.utilidad < 0 ? "text-alerta" : ""}`}>
                  {cop.format(t.utilidad)}
                </td>
                <td className="px-6 py-3 text-right text-suave">
                  {t.margen === null ? "—" : `${t.margen.toFixed(0)} %`}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="px-6 pb-6 pt-3 text-xs text-suave">
          Ingresos netos = lo cobrado sin el IVA. Los gastos se toman tal como los registras. No incluye el costo
          de cada producto.
        </p>
      </section>
    </div>
  );
}