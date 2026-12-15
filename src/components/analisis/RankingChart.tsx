"use client";

import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export type FilaRanking = { nombre: string; valor: number; etiqueta: string };

export default function RankingChart({ datos }: { datos: FilaRanking[] }) {
  if (datos.length === 0) return <p className="py-10 text-sm text-suave">Aún no hay ventas para mostrar.</p>;

  return (
    <div style={{ height: Math.max(datos.length * 56, 200) }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={datos} layout="vertical" margin={{ top: 4, right: 96, left: 0, bottom: 4 }}>
          <XAxis type="number" hide />
          <YAxis
            type="category"
            dataKey="nombre"
            width={150}
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 13, fill: "var(--color-tinta)" }}
            tickFormatter={(v: string) => (v.length > 20 ? `${v.slice(0, 19)}…` : v)}
          />
          <Tooltip
            cursor={{ fill: "var(--color-marca)", fillOpacity: 0.08 }}
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const p = payload[0].payload as FilaRanking;
              return (
                <div className="rounded-lg bg-black/60 px-3 py-2 text-sm text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md">
                  <p className="font-medium">{p.nombre}</p>
                  <p className="text-white/80">{p.etiqueta}</p>
                </div>
              );
            }}
          />
          <Bar dataKey="valor" fill="var(--color-marca)" radius={[0, 10, 10, 0]} barSize={26}>
            <LabelList dataKey="etiqueta" position="right" fill="var(--color-tinta)" fontSize={13} fontWeight={600} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}