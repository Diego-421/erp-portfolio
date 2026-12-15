"use client";

import { useOptimistic, useState, useTransition } from "react";
import {
  COLORES_ESTADO,
  etiquetaEstado,
  transicionesPermitidas,
  type RolPedido,
} from "@/lib/pedidos";
import { cambiarEstado } from "./actions";

export default function EstadoSelector({
  id,
  estado,
  rol,
}: {
  id: number;
  estado: string;
  rol: RolPedido;
}) {
  const [enCurso, iniciar] = useTransition();
  // El estado "optimista" se ve al instante; si el servidor falla, vuelve solo al real
  const [mostrado, setMostrado] = useOptimistic(estado);
  const [error, setError] = useState<string | null>(null);

  // Solo se ofrecen los cambios que el flujo permite para este rol
  const siguientes = transicionesPermitidas(mostrado, rol);

  function alCambiar(nuevo: string) {
    if (
      nuevo === "CANCELADO" &&
      !window.confirm(`¿Cancelar el pedido #${id}? El stock se devolverá y no se podrá reactivar.`)
    ) {
      return; // el selector sigue mostrando el estado de antes
    }

    setError(null);
    iniciar(async () => {
      setMostrado(nuevo);
      const resultado = await cambiarEstado(id, nuevo);
      if (resultado.error) setError(resultado.error);
    });
  }

  // Sin cambios posibles para este rol: solo se muestra la etiqueta
  if (siguientes.length === 0) {
    return (
      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${COLORES_ESTADO[mostrado] ?? ""}`}>
        {etiquetaEstado(mostrado)}
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        value={mostrado}
        onChange={(e) => alCambiar(e.target.value)}
        disabled={enCurso}
        aria-label={`Estado del pedido #${id}`}
        className={`rounded-full px-3 py-1 text-xs font-medium ${COLORES_ESTADO[mostrado] ?? ""}`}
      >
        {[mostrado, ...siguientes].map((e) => (
          <option key={e} value={e}>
            {etiquetaEstado(e)}
          </option>
        ))}
      </select>
      {enCurso && <span className="text-xs text-suave">Guardando…</span>}
      {error && (
        <span role="alert" className="text-xs text-alerta">
          {error}
        </span>
      )}
    </div>
  );
}