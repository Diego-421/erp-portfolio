import Link from "next/link";
import { Package, TrendingUp, Wallet, type LucideIcon } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { obtenerAnalisis } from "@/lib/analisis-datos";
import type { Metrica, NivelCobertura } from "@/lib/analisis";
import { cop } from "@/lib/format";
import Pulso from "@/components/Pulso";
import EvolucionChart from "@/components/analisis/EvolucionChart";
import ParticipacionChart from "@/components/analisis/ParticipacionChart";
import RankingChart from "@/components/analisis/RankingChart";

export const dynamic = "force-dynamic";

const NIVELES: Record<NivelCobertura, { texto: string; clases: string }> = {
  critico: { texto: "Crítico", clases: "bg-red-100 text-red-900" },
  atencion: { texto: "Atención", clases: "bg-amber-100 text-amber-900" },
  ok: { texto: "Suficiente", clases: "bg-emerald-100 text-emerald-900" },
  "sin-ventas": { texto: "Sin ventas", clases: "bg-stone-200 text-stone-700" },
};

function Dato({ icono: Icono, titulo, valor }: { icono: LucideIcon; titulo: string; valor: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-borde bg-white p-5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-marca/10 text-marca">
        <Icono size={22} aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-suave">{titulo}</p>
        <p className="truncate font-display text-xl font-semibold tracking-tight">{valor}</p>
      </div>
    </div>
  );
}

export default async function AnalisisPage({
  searchParams,
}: {
  searchParams: Promise<{ metrica?: string }>;
}) {
  await requireUser();

  const { metrica: pedida } = await searchParams;
  const metrica: Metrica = pedida === "unidades" ? "unidades" : "ingresos";
  const a = await obtenerAnalisis(metrica);

  const formato = (v: number) => (metrica === "ingresos" ? cop.format(v) : `${v} uds.`);
  const estrella = a.top[0];
  const conVentas = a.cobertura.filter((c) => c.nivel !== "sin-ventas");
  const sinVentas = a.cobertura.length - conVentas.length;

  const ranking = a.top.map((f) => ({ nombre: f.nombre, valor: f.valor, etiqueta: formato(f.valor) }));
  const porciones = a.porciones.map((p) => ({ ...p, etiqueta: formato(p.valor) }));

  const base = "rounded-md px-3.5 py-2 text-sm font-medium transition-colors";
  const activo = "bg-white text-marca shadow-sm";
  const inactivo = "text-suave hover:text-tinta";

  return (
    <div className="max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl">Análisis de productos</h1>
          <p className="mt-1 text-sm text-suave">Últimos 6 meses, sin contar pedidos cancelados.</p>
        </div>
        <nav aria-label="Métrica" className="inline-flex gap-1 rounded-lg border border-borde bg-papel/60 p-1">
          <Link
            href="/analisis?metrica=ingresos"
            aria-current={metrica === "ingresos" ? "page" : undefined}
            className={`${base} ${metrica === "ingresos" ? activo : inactivo}`}
          >
            Ingresos
          </Link>
          <Link
            href="/analisis?metrica=unidades"
            aria-current={metrica === "unidades" ? "page" : undefined}
            className={`${base} ${metrica === "unidades" ? activo : inactivo}`}
          >
            Unidades
          </Link>
        </nav>
      </header>

      {a.filas.length === 0 ? (
        <p className="rounded-2xl border border-borde bg-white p-8 text-suave">
          Todavía no hay ventas en los últimos 6 meses para analizar.
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Dato
              icono={TrendingUp}
              titulo="Producto estrella"
              valor={estrella ? `${estrella.nombre} · ${estrella.porcentaje.toFixed(0)} %` : "—"}
            />
            <Dato icono={Package} titulo="Unidades vendidas" valor={`${a.totales.unidades} en ${a.totales.productos} productos`} />
            <Dato icono={Wallet} titulo="Ingresos" valor={cop.format(a.totales.ingresos)} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-2xl border border-borde bg-white p-6 lg:col-span-2">
              <h2 className="mb-4 text-sm font-semibold">Ranking de productos</h2>
              <RankingChart datos={ranking} />
            </section>

            <section className="rounded-2xl border border-borde bg-white p-6">
              <h2 className="mb-4 text-sm font-semibold">Participación en {metrica === "ingresos" ? "los ingresos" : "las unidades"}</h2>
              <ParticipacionChart
                datos={porciones}
                centro={{ valor: String(a.totales.productos), texto: "productos" }}
              />
            </section>
          </div>

          <section className="rounded-2xl border border-borde bg-white p-6">
            <h2 className="mb-4 text-sm font-semibold">Evolución mensual de los 5 principales</h2>
            <EvolucionChart datos={a.evolucion.datos} series={a.evolucion.series} metrica={metrica} />
          </section>

          <section className="rounded-2xl border border-borde bg-white">
            <div className="px-6 pt-6">
              <h2 className="text-sm font-semibold">Cobertura de stock: ¿cuándo se agota cada producto?</h2>
              <p className="mt-1 text-sm text-suave">
                Estimación según el ritmo de ventas de los últimos 30 días. Los productos críticos (7 días o menos)
                llevan un indicador parpadeante.
              </p>
            </div>
            {conVentas.length === 0 ? (
              <p className="px-6 py-8 text-sm text-suave">No hay ventas en los últimos 30 días para estimar.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="mt-4 w-full text-left text-sm">
                  <thead className="border-y border-borde bg-papel/60">
                    <tr>
                      <th className="px-6 py-3 font-semibold">Producto</th>
                      <th className="px-6 py-3 text-right font-semibold">Stock</th>
                      <th className="px-6 py-3 text-right font-semibold">Vendidas (30 d)</th>
                      <th className="px-6 py-3 text-right font-semibold">Se agota en</th>
                      <th className="px-6 py-3 font-semibold">Nivel</th>
                    </tr>
                  </thead>
                  <tbody>
                    {conVentas.map((c) => (
                      <tr key={c.id} className="border-b border-borde last:border-0">
                        <td className="px-6 py-4 font-medium">
                          <span className="inline-flex items-center gap-2.5">
                            {c.nivel === "critico" && <Pulso />}
                            {c.nombre}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">{c.stock}</td>
                        <td className="px-6 py-4 text-right">{c.vendidas}</td>
                        <td className="px-6 py-4 text-right font-semibold">
                          {c.dias === null ? "—" : c.dias === 0 ? "Hoy" : `${c.dias} días`}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${NIVELES[c.nivel].clases}`}>
                            {NIVELES[c.nivel].texto}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {sinVentas > 0 && (
              <p className="px-6 pb-6 pt-4 text-xs text-suave">
                {sinVentas} {sinVentas === 1 ? "producto no tuvo" : "productos no tuvieron"} ventas en los últimos 30 días y no se estima.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}