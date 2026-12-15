"use client";

import { Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cop, copCompacto } from "@/lib/format";

export type PuntoFlujo = { etiqueta: string; ingresosNetos: number; gastos: number; utilidad: number };

const SERIES = [
  { nombre: "Ingresos netos", color: "var(--color-marca)" },
  { nombre: "Gastos", color: "#d9822b" },
  { nombre: "Utilidad", color: "#3b82a6" },
];

export default function FlujoChart({ datos }: { datos: PuntoFlujo[] }) {
  return (
    <div>
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {SERIES.map((s) => (
          <li key={s.nombre} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
            {s.nombre}
          </li>
        ))}
      </ul>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={datos} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="var(--color-borde)" strokeDasharray="3 3" />
            <XAxis dataKey="etiqueta" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: "var(--color-suave)" }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={56}
              tick={{ fontSize: 12, fill: "var(--color-suave)" }}
              tickFormatter={(v: number) => `$${copCompacto.format(v)}`}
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
                        {p.name}: {cop.format(Number(p.value))}
                      </p>
                    ))}
                  </div>
                );
              }}
            />
            <Bar dataKey="ingresosNetos" name="Ingresos netos" fill="var(--color-marca)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="gastos" name="Gastos" fill="#d9822b" radius={[6, 6, 0, 0]} />
            <Line type="monotone" dataKey="utilidad" name="Utilidad" stroke="#3b82a6" strokeWidth={2.5} dot={{ r: 3 }} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}