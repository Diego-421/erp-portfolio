"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { aTexto } from "@/lib/fechas";

const atajos = [
  {
    texto: "Este mes",
    rango: () => {
      const hoy = new Date();
      return [new Date(hoy.getFullYear(), hoy.getMonth(), 1), hoy];
    },
  },
  {
    texto: "Mes anterior",
    rango: () => {
      const hoy = new Date();
      return [
        new Date(hoy.getFullYear(), hoy.getMonth() - 1, 1),
        new Date(hoy.getFullYear(), hoy.getMonth(), 0),
      ];
    },
  },
  {
    texto: "Últimos 30 días",
    rango: () => {
      const hoy = new Date();
      const inicio = new Date(hoy);
      inicio.setDate(inicio.getDate() - 29);
      return [inicio, hoy];
    },
  },
];

const campo = "rounded-md border border-borde bg-white px-3 py-2 text-sm";

export default function FiltrosPedidos({ estados }: { estados: readonly string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const estado = params.get("estado") ?? "";
  const desde = params.get("desde") ?? "";
  const hasta = params.get("hasta") ?? "";
  const hayFiltros = Boolean(estado || desde || hasta);

  function aplicar(cambios: Record<string, string>) {
    const nuevos = new URLSearchParams(params.toString());
    for (const [clave, valor] of Object.entries(cambios)) {
      if (valor) nuevos.set(clave, valor);
      else nuevos.delete(clave);
    }
    nuevos.delete("page"); // al filtrar siempre se vuelve a la página 1
    const qs = nuevos.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname);
  }

  // Mientras se teclea el año ("0002", "0020"…) el navegador ya emite fechas: se esperan a una razonable
  function alCambiarFecha(clave: "desde" | "hasta", valor: string) {
    if (valor === "" || valor.slice(0, 4) >= "1900") aplicar({ [clave]: valor });
  }

  return (
    // La key reinicia los campos cuando cambia la URL (por ejemplo al limpiar filtros)
    <div key={`${estado}|${desde}|${hasta}`} className="mb-4 space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          <span className="mb-1 block text-tinta/70">Estado</span>
          <select
            defaultValue={estado}
            onChange={(e) => aplicar({ estado: e.target.value })}
            className={campo}
          >
            <option value="">Todos</option>
            {estados.map((e) => (
              <option key={e} value={e}>
                {e.charAt(0) + e.slice(1).toLowerCase()}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-tinta/70">Desde</span>
          <input
            type="date"
            defaultValue={desde}
            max={hasta || undefined}
            onChange={(e) => alCambiarFecha("desde", e.target.value)}
            className={campo}
          />
        </label>

        <label className="text-sm">
          <span className="mb-1 block text-tinta/70">Hasta</span>
          <input
            type="date"
            defaultValue={hasta}
            min={desde || undefined}
            onChange={(e) => alCambiarFecha("hasta", e.target.value)}
            className={campo}
          />
        </label>

        {hayFiltros && (
          <button
            type="button"
            onClick={() => aplicar({ estado: "", desde: "", hasta: "" })}
            className="py-2 text-sm text-marca hover:underline"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="text-tinta/70">Atajos:</span>
        {atajos.map((a) => (
          <button
            key={a.texto}
            type="button"
            onClick={() => {
              const [inicio, fin] = a.rango();
              aplicar({ desde: aTexto(inicio), hasta: aTexto(fin) });
            }}
            className="rounded-full border border-borde bg-white px-3 py-1 hover:bg-papel"
          >
            {a.texto}
          </button>
        ))}
      </div>
    </div>
  );
}