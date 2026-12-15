import Link from "next/link";
import {
  Plus,
  ShoppingBag,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { obtenerDashboard } from "@/lib/dashboard";
import { cop } from "@/lib/format";
import { COLORES_ESTADO, etiquetaEstado } from "@/lib/pedidos";
import VentasChart from "@/components/dashboard/VentasChart";
import EstadosChart from "@/components/dashboard/EstadosChart";
import BarrasLista from "@/components/dashboard/BarrasLista";
import Pulso from "@/components/Pulso";
import Sparkline from "@/components/Sparkline";

export const dynamic = "force-dynamic";

const porcentaje = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });
const fechaHora = new Intl.DateTimeFormat("es-CO", { dateStyle: "short", timeStyle: "short" });

function Panel({
  titulo,
  adorno,
  children,
}: {
  titulo: string;
  adorno?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-borde bg-white p-6">
      <h2 className="mb-5 flex items-center gap-2.5 text-sm font-semibold">
        {adorno}
        {titulo}
      </h2>
      {children}
    </section>
  );
}

function Kpi({
  icono: Icono,
  titulo,
  valor,
  nota,
  tendencia,
  id,
}: {
  icono: LucideIcon;
  titulo: string;
  valor: string;
  nota?: string;
  tendencia: number[];
  id: string;
}) {
  return (
    <div className="flex flex-1 items-center gap-4 px-6 py-5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-marca/10 text-marca">
        <Icono size={22} aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-suave">{titulo}</p>
        <p className="font-display text-2xl font-semibold tracking-tight">{valor}</p>
        {nota && <p className="text-xs text-suave">{nota}</p>}
      </div>
      <Sparkline valores={tendencia} id={id} etiqueta={`Tendencia de ${titulo.toLowerCase()} en los últimos 6 meses`} />
    </div>
  );
}

// Dentro de la tarjeta verde, la gráfica usa colores claros (las variables se cambian solo ahí)
const coloresSobreVerde = {
  "--color-marca": "#a7f0da",
  "--color-suave": "rgb(255 255 255 / 0.72)",
  "--color-borde": "rgb(255 255 255 / 0.14)",
} as React.CSSProperties;

export default async function Home() {
  const usuario = await requireUser();
  const d = await obtenerDashboard();
  const hayVentas = d.ventasMensuales.some((v) => v.ingresos > 0);

  return (
    <div className="max-w-7xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-suave first-letter:uppercase">{d.mesActual}</p>
          <h1 className="text-3xl sm:text-4xl">Hola, {usuario.nombre.split(" ")[0]}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/clientes"
            className="inline-flex items-center gap-2 rounded-md border border-borde bg-white px-4 py-2.5 text-sm font-medium hover:bg-papel"
          >
            <Users size={16} aria-hidden /> Clientes
          </Link>
          <Link
            href="/pedidos/nuevo"
            className="inline-flex items-center gap-2 rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro"
          >
            <Plus size={16} aria-hidden /> Nuevo pedido
          </Link>
        </div>
      </header>

      {/* Bloque principal: ingresos del mes + indicadores */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="grano relative overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0a3a31_0%,#0f5c4d_55%,#15806e_100%)] p-6 text-white shadow-lg sm:p-8 lg:col-span-2">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <div aria-hidden className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-[#d9822b]/25 blur-3xl" />

          <div className="relative">
            <p className="text-sm font-medium text-white/80">Ingresos del mes</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="font-display text-4xl font-bold tracking-tight text-white tabular-nums sm:text-5xl">
                {cop.format(d.ingresosMes)}
              </p>
              {d.variacion !== null && (
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                    d.variacion >= 0 ? "bg-[#34d399]/20 text-[#bbf7d0]" : "bg-[#fb7185]/25 text-[#fecdd3]"
                  }`}
                >
                  {d.variacion >= 0 ? <TrendingUp size={14} aria-hidden /> : <TrendingDown size={14} aria-hidden />}
                  {d.variacion >= 0 ? "+" : ""}
                  {porcentaje.format(d.variacion)} % frente al mes anterior
                </span>
              )}
            </div>

            <div className="mt-6" style={coloresSobreVerde}>
              {hayVentas ? (
                <VentasChart datos={d.ventasMensuales} />
              ) : (
                <p className="py-16 text-sm text-white/75">
                  Todavía no hay ventas registradas en los últimos 6 meses.
                </p>
              )}
            </div>
          </div>
        </section>

        <section className="flex flex-col divide-y divide-borde rounded-2xl border border-borde bg-white">
          <Kpi
            id="pedidos"
            icono={ShoppingBag}
            titulo="Pedidos del mes"
            valor={String(d.pedidosMes)}
            tendencia={d.tendencias.pedidos}
          />
          <Kpi
            id="ticket"
            icono={Wallet}
            titulo="Ticket promedio"
            valor={cop.format(d.ticketPromedio)}
            tendencia={d.tendencias.ticket}
          />
          <Kpi
            id="clientes"
            icono={Users}
            titulo="Clientes activos"
            valor={String(d.clientesActivosMes)}
            nota={`de ${d.totalClientes} registrados`}
            tendencia={d.tendencias.clientes}
          />
        </section>
      </div>

      {/* Tres paneles de detalle */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel titulo="Productos más vendidos">
          <BarrasLista
            numerar
            filas={d.topProductos.map((p) => ({ etiqueta: p.nombre, valor: p.unidades }))}
            unidad="uds."
            vacio="Aún no hay ventas."
          />
        </Panel>

        <Panel titulo="Pedidos por estado">
          <EstadosChart datos={d.estados} />
        </Panel>

        {/* El pulso aparece solo si de verdad hay productos por reponer */}
        <Panel titulo="Stock bajo (menos de 10)" adorno={d.stockBajo.length > 0 ? <Pulso /> : undefined}>
          <BarrasLista
            filas={d.stockBajo.map((p) => ({ etiqueta: p.nombre, valor: p.stock }))}
            unidad="uds."
            color="bg-alerta"
            vacio="Todo el inventario está bien abastecido."
          />
        </Panel>
      </div>

      {/* Pedidos con actividad reciente: ordenados por su última modificación */}
      <section className="rounded-2xl border border-borde bg-white">
        <div className="flex items-center justify-between px-6 pt-6">
          <h2 className="text-sm font-semibold">Pedidos con actividad reciente</h2>
          <Link href="/pedidos" className="text-sm font-medium text-marca hover:underline">
            Ver todos
          </Link>
        </div>
        {d.ultimos.length === 0 ? (
          <p className="px-6 py-6 text-sm text-suave">Todavía no hay pedidos.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="mt-4 w-full text-left text-sm">
              <thead className="border-y border-borde bg-papel/60">
                <tr>
                  <th className="px-6 py-3 font-semibold">N.º</th>
                  <th className="px-6 py-3 font-semibold">Cliente</th>
                  <th className="px-6 py-3 font-semibold">Estado</th>
                  <th className="px-6 py-3 font-semibold">Última actualización</th>
                  <th className="px-6 py-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody>
                {d.ultimos.map((p) => {
                  const total = p.items.reduce((acc, it) => acc + it.cantidad * it.precio, 0);
                  return (
                    <tr key={p.id} className="border-b border-borde last:border-0">
                      <td className="px-6 py-4 font-medium">#{p.id}</td>
                      <td className="px-6 py-4">
                        <Link href={`/clientes/${p.clienteId}`} className="hover:text-marca hover:underline">
                          {p.cliente.nombre}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${COLORES_ESTADO[p.estado]}`}
                        >
                          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
                          {etiquetaEstado(p.estado)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-suave">
                        {fechaHora.format(p.actualizadoEn)}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold">{cop.format(total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}