"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cop, copCompacto } from "@/lib/format";

export type PuntoVentas = { mes: string; ingresos: number; pedidos: number };

// Variables CSS: así la gráfica cambia sola con el modo oscuro
const MARCA = "var(--color-marca)";
const TEXTO = "var(--color-suave)";

export default function VentasChart({ datos }: { datos: PuntoVentas[] }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={datos} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="rellenoVentas" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={MARCA} stopOpacity={0.35} />
              <stop offset="100%" stopColor={MARCA} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--color-borde)" strokeDasharray="3 3" />
          <XAxis
            dataKey="mes"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 12, fill: TEXTO }}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            width={52}
            tick={{ fontSize: 12, fill: TEXTO }}
            tickFormatter={(v: number) => `$${copCompacto.format(v)}`}
          />
          <Tooltip
            // línea vertical punteada que sigue al cursor
            cursor={{ stroke: MARCA, strokeOpacity: 0.55, strokeDasharray: "4 4" }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as PuntoVentas;
              return (
                // efecto cristal: fondo oscuro translúcido con desenfoque
                <div className="rounded-lg bg-black/60 px-3 py-2 text-sm text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md">
                  <p className="font-medium capitalize">{p.mes}</p>
                  <p>{cop.format(p.ingresos)}</p>
                  <p className="text-white/70">
                    {p.pedidos} {p.pedidos === 1 ? "pedido" : "pedidos"}
                  </p>
                </div>
              );
            }}
          />
          <Area
            type="monotone"
            dataKey="ingresos"
            stroke={MARCA}
            strokeWidth={2.5}
            fill="url(#rellenoVentas)"
            // un punto marcado en cada mes
            dot={{ r: 3.5, fill: MARCA, strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}