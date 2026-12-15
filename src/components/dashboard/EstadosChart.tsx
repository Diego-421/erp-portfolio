"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

export type DatoEstado = { estado: string; cantidad: number };

const COLORES: Record<string, string> = {
  PENDIENTE: "#d99a1f",
  PAGADO: "var(--color-marca)",
  ENVIADO: "#3b82a6",
  CANCELADO: "#a8b0ab",
};

export default function EstadosChart({ datos }: { datos: DatoEstado[] }) {
  const total = datos.reduce((acc, d) => acc + d.cantidad, 0);

  if (total === 0) {
    return <p className="py-10 text-sm text-tinta/70">Aún no hay pedidos para mostrar.</p>;
  }

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative h-40 w-40 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={datos.filter((d) => d.cantidad > 0)}
              dataKey="cantidad"
              nameKey="estado"
              innerRadius={48}
              outerRadius={74}
              paddingAngle={2}
              stroke="none"
            >
              {datos
                .filter((d) => d.cantidad > 0)
                .map((d) => (
                  <Cell key={d.estado} fill={COLORES[d.estado]} />
                ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as DatoEstado;
                return (
                  <div className="rounded-lg bg-black/60 px-3 py-2 text-sm text-white shadow-lg ring-1 ring-white/15 backdrop-blur-md">
                    {d.estado}: {d.cantidad}
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-semibold">{total}</span>
          <span className="text-xs text-tinta/70">pedidos</span>
        </div>
      </div>

      <ul className="space-y-2 text-sm">
        {datos.map((d) => (
          <li key={d.estado} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: COLORES[d.estado] }}
            />
            <span className="capitalize">{d.estado.toLowerCase()}</span>
            <span className="ml-auto pl-3 font-medium">{d.cantidad}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}