"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { colorDe } from "./colores";

export type PorcionGrafica = { nombre: string; valor: number; porcentaje: number; etiqueta: string };

export default function ParticipacionChart({
  datos,
  centro,
}: {
  datos: PorcionGrafica[];
  centro: { valor: string; texto: string };
}) {
  if (datos.length === 0) return <p className="py-10 text-sm text-suave">Aún no hay ventas para mostrar.</p>;

  return (
    <div>
      <div className="relative mx-auto h-48 w-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={datos} dataKey="valor" nameKey="nombre" innerRadius={62} outerRadius={92} paddingAngle={2} stroke="none">
              {datos.map((d, i) => (
                <Cell key={d.nombre} fill={colorDe(i, d.nombre)} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as PorcionGrafica;
                return (
                  <div className="rounded-lg bg-black/60 px-3 py-2 text-sm text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md">
                    <p className="font-medium">{p.nombre}</p>
                    <p className="text-white/80">
                      {p.etiqueta} · {p.porcentaje.toFixed(0)} %
                    </p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-semibold">{centro.valor}</span>
          <span className="text-xs text-suave">{centro.texto}</span>
        </div>
      </div>

      <ul className="mt-5 space-y-2 text-sm">
        {datos.map((d, i) => (
          <li key={d.nombre} className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: colorDe(i, d.nombre) }} />
            <span className="min-w-0 flex-1 truncate">{d.nombre}</span>
            <span className="font-semibold tabular-nums">{d.porcentaje.toFixed(0)} %</span>
          </li>
        ))}
      </ul>
    </div>
  );
}