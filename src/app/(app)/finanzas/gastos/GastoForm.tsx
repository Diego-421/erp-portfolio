"use client";

import { useActionState } from "react";
import { CATEGORIAS_GASTO } from "@/lib/finanzas";
import { crearGasto, type EstadoGasto } from "./actions";

const campo = "w-full rounded-md border border-borde px-3 py-2.5 text-sm";

export default function GastoForm({ hoy }: { hoy: string }) {
  const [estado, accion, pendiente] = useActionState<EstadoGasto, FormData>(crearGasto, {});
  const v = estado.valores;

  return (
    <form action={accion} className="rounded-2xl border border-borde bg-white p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm">
          <span className="mb-1 block text-suave">Fecha</span>
          <input name="fecha" type="date" required defaultValue={v?.fecha ?? hoy} className={campo} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Categoría</span>
          <select name="categoria" required defaultValue={v?.categoria ?? ""} className={campo}>
            <option value="" disabled>
              Elige una categoría
            </option>
            {CATEGORIAS_GASTO.map((c) => (
              <option key={c.clave} value={c.clave}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Monto (COP)</span>
          <input name="monto" type="number" min={1} step="any" required defaultValue={v?.monto} className={campo} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Proveedor (opcional)</span>
          <input name="proveedor" defaultValue={v?.proveedor} className={campo} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-suave">Concepto</span>
          <input name="concepto" required defaultValue={v?.concepto} placeholder="Ej.: arriendo de diciembre" className={campo} />
        </label>
        <label className="text-sm sm:col-span-2">
          <span className="mb-1 block text-suave">Notas (opcional)</span>
          <input name="notas" defaultValue={v?.notas} className={campo} />
        </label>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button
          disabled={pendiente}
          className="rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro disabled:opacity-60"
        >
          {pendiente ? "Guardando…" : "Registrar gasto"}
        </button>
        {estado.error && (
          <p role="alert" className="text-sm text-alerta">
            {estado.error}
          </p>
        )}
        {estado.ok && (
          <p role="status" className="text-sm text-marca">
            {estado.ok}
          </p>
        )}
      </div>
    </form>
  );
}