"use client";

import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { cop } from "@/lib/format";
import {
  COLORES_ESTADO,
  etiquetaEstado,
  motivoBloqueo,
  transicionesPermitidas,
  type RolPedido,
} from "@/lib/pedidos";
import { moverTarjeta, type Columna } from "@/lib/tablero";
import { cambiarEstado } from "../actions";

export default function Tablero({
  columnas: desdeServidor,
  rol,
}: {
  columnas: Columna[];
  rol: RolPedido;
}) {
  // La tarjeta se mueve al instante en pantalla; si el servidor la rechaza, vuelve sola
  const [columnas, moverEnPantalla] = useOptimistic(
    desdeServidor,
    (actual, cambio: { id: number; estado: string }) => moverTarjeta(actual, cambio.id, cambio.estado)
  );
  const [enCurso, iniciar] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState<{ id: number; desde: string } | null>(null);
  const [sobre, setSobre] = useState<string | null>(null);

  const esValido = (desde: string, hacia: string) => desde !== hacia && motivoBloqueo(desde, hacia, rol) === null;

  function pedirCambio(id: number, estado: string) {
    const origen = columnas.find((c) => c.tarjetas.some((t) => t.id === id))?.estado;
    if (!origen || origen === estado) return;

    const bloqueo = motivoBloqueo(origen, estado, rol);
    if (bloqueo) {
      setError(bloqueo);
      return;
    }
    if (
      estado === "CANCELADO" &&
      !window.confirm(`¿Cancelar el pedido #${id}? El stock se devolverá y no se podrá reactivar.`)
    ) {
      return;
    }

    setError(null);
    iniciar(async () => {
      moverEnPantalla({ id, estado });
      const resultado = await cambiarEstado(id, estado);
      if (resultado.error) setError(resultado.error);
    });
  }

  return (
    <>
      <p className="mb-4 text-sm text-suave" role="status">
        Arrastra una tarjeta a otra columna para avanzar el pedido (las columnas a las que no puede ir se atenúan).
        También puedes usar el selector de cada tarjeta.
        {rol === "VENDEDOR" && " Cancelar un pedido ya pagado o deshacer un paso lo hace un administrador."}
        {enCurso && <span className="ml-2 font-medium text-marca">Guardando…</span>}
      </p>
      {error && (
        <p role="alert" className="mb-4 rounded-md bg-alerta/10 px-3 py-2 text-sm text-alerta">
          {error}
        </p>
      )}

      <div className="flex gap-4 overflow-x-auto pb-4 xl:overflow-visible">
        {columnas.map((col) => {
          const valida = arrastrando ? esValido(arrastrando.desde, col.estado) : false;
          const resaltada = sobre === col.estado;
          const aspecto = !arrastrando
            ? "bg-papel/70"
            : !valida
              ? "bg-papel/70 opacity-40"
              : resaltada
                ? "bg-marca/10 ring-2 ring-marca"
                : "bg-papel/70 ring-1 ring-marca/40";

          return (
            <section
              key={col.estado}
              aria-label={`Pedidos ${etiquetaEstado(col.estado).toLowerCase()}`}
              onDragOver={(e) => {
                if (!arrastrando || !valida) return;
                e.preventDefault();
                setSobre(col.estado);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setSobre(null);
              }}
              onDrop={(e) => {
                e.preventDefault();
                const id = Number(e.dataTransfer.getData("text/plain"));
                setSobre(null);
                setArrastrando(null);
                pedirCambio(id, col.estado);
              }}
              className={`w-72 shrink-0 rounded-2xl p-3 transition-all xl:w-auto xl:min-w-0 xl:flex-1 ${aspecto}`}
            >
              <header className="mb-3 flex items-center justify-between px-1">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${COLORES_ESTADO[col.estado]}`}
                >
                  <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" />
                  {etiquetaEstado(col.estado)}
                </span>
                <span className="text-sm font-semibold text-suave">{col.total}</span>
              </header>

              {col.tarjetas.length === 0 ? (
                <p className="rounded-xl border border-dashed border-borde px-3 py-8 text-center text-sm text-suave">
                  Sin pedidos
                </p>
              ) : (
                <ul className="space-y-3">
                  {col.tarjetas.map((t) => {
                    const siguientes = transicionesPermitidas(col.estado, rol);
                    const arrastrable = siguientes.length > 0;
                    return (
                      <li
                        key={t.id}
                        draggable={arrastrable}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", String(t.id));
                          e.dataTransfer.effectAllowed = "move";
                          setArrastrando({ id: t.id, desde: col.estado });
                        }}
                        onDragEnd={() => {
                          setArrastrando(null);
                          setSobre(null);
                        }}
                        className={`rounded-xl border border-borde bg-white p-4 shadow-sm ${
                          arrastrable ? "cursor-grab active:cursor-grabbing" : ""
                        } ${arrastrando?.id === t.id ? "opacity-40" : ""}`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <Link
                            href={`/pedidos/${t.id}/comprobante`}
                            draggable={false}
                            className="font-semibold hover:text-marca hover:underline"
                          >
                            #{t.id}
                          </Link>
                          <span className="text-xs text-suave">{t.fecha}</span>
                        </div>
                        <Link
                          href={`/clientes/${t.clienteId}`}
                          draggable={false}
                          className="mt-0.5 block truncate text-sm font-medium text-marca hover:underline"
                        >
                          {t.cliente}
                        </Link>
                        <ul className="mt-2 space-y-0.5 text-xs text-suave">
                          {t.productos.slice(0, 2).map((p) => (
                            <li key={p} className="truncate">
                              {p}
                            </li>
                          ))}
                          {t.productos.length > 2 && <li>+{t.productos.length - 2} más</li>}
                        </ul>
                        <p className="mt-3 flex items-baseline justify-between border-t border-borde pt-3 text-sm">
                          <span className="text-suave">{t.unidades} uds.</span>
                          <span className="font-semibold">{cop.format(t.total)}</span>
                        </p>

                        {arrastrable && (
                          <select
                            aria-label={`Mover el pedido #${t.id}`}
                            value={col.estado}
                            onChange={(e) => pedirCambio(t.id, e.target.value)}
                            className="mt-3 w-full rounded-md border border-borde px-2 py-1.5 text-xs"
                          >
                            {[col.estado, ...siguientes].map((e) => (
                              <option key={e} value={e}>
                                {e === col.estado
                                  ? `En ${etiquetaEstado(e).toLowerCase()}`
                                  : `Mover a ${etiquetaEstado(e).toLowerCase()}`}
                              </option>
                            ))}
                          </select>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {col.total > col.tarjetas.length && (
                <p className="mt-3 px-1 text-center text-xs text-suave">
                  Mostrando los {col.tarjetas.length} más recientes de {col.total}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}