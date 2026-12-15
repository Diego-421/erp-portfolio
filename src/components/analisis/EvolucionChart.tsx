"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SerieEvolucion } from "@/lib/analisis";
import { copCompacto } from "@/lib/format";
import { colorDe } from "./colores";

const redondeoSuperior: [number, number, number, number] = [6, 6, 0, 0];

export default function EvolucionChart({
  datos,
  series,
  metrica,
}: {
  datos: Record<string, string | number>[];
  series: SerieEvolucion[];
  metrica: "unidades" | "ingresos";
}) {
  if (series.length === 0) return <p className="py-10 text-sm text-suave">Aún no hay ventas para mostrar.</p>;

  const formatear = (v: number) => (metrica === "ingresos" ? `$${copCompacto.format(v)}` : String(v));

  return (
    <div>
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {series.map((s, i) => (
          <li key={s.clave} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorDe(i) }} />
            {s.nombre}
          </li>
        ))}
      </ul>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-borde)" strokeDasharray="3 3" />
            <XAxis dataKey="mes" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--color-suave)" }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={52}
              tick={{ fontSize: 12, fill: "var(--color-suave)" }}
              tickFormatter={(v: number) => formatear(v)}
            />
            <Tooltip
              cursor={{ fill: "var(--color-marca)", fillOpacity: 0.08 }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div className="rounded-lg bg-black/60 px-3 py-2 text-sm text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md">
                    <p className="mb-1 font-medium capitalize">{label}</p>
                    {payload.map((p) => (
                      <p key={String(p.dataKey)} className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                        {p.name}: {formatear(Number(p.value))}
                      </p>
                    ))}
                  </div>
                );
              }}
            />
            {series.map((s, i) => (
              <Bar
                key={s.clave}
                dataKey={s.clave}
                name={s.nombre}
                stackId="a"
                fill={colorDe(i)}
                radius={i === series.length - 1 ? redondeoSuperior : 0}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}