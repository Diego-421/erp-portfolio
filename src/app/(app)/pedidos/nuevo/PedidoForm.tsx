"use client";

import { useActionState, useRef, useState } from "react";
import { crearPedido, type EstadoForm } from "../actions";
import { cop } from "@/lib/format";

type Cliente = { id: number; nombre: string };
type Producto = { id: number; nombre: string; precio: number; stock: number };
type Linea = { key: number; productoId: string; cantidad: number };

export default function PedidoForm({
  clientes,
  productos,
  clienteInicial,
}: {
  clientes: Cliente[];
  productos: Producto[];
  clienteInicial?: number;
}) {
  const [estado, accion, pendiente] = useActionState<EstadoForm, FormData>(crearPedido, {});
  const contador = useRef(1);
  const [lineas, setLineas] = useState<Linea[]>([{ key: 0, productoId: "", cantidad: 1 }]);

  const total = lineas.reduce((acc, l) => {
    const p = productos.find((x) => String(x.id) === l.productoId);
    return acc + (p ? p.precio * l.cantidad : 0);
  }, 0);

  function actualizar(key: number, cambios: Partial<Linea>) {
    setLineas((ls) => ls.map((l) => (l.key === key ? { ...l, ...cambios } : l)));
  }

  return (
    <form action={accion} className="space-y-5 rounded-lg border border-borde bg-white p-5">
      <div>
        <label className="mb-1 block text-sm font-medium">Cliente</label>
        <select
          name="clienteId"
          required
          defaultValue={clienteInicial ? String(clienteInicial) : ""}
          className="w-full rounded-md border border-borde px-3 py-2 text-sm"
        >
          <option value="" disabled>
            Selecciona un cliente
          </option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        <p className="text-sm font-medium">Productos</p>
        {lineas.map((l) => {
          const p = productos.find((x) => String(x.id) === l.productoId);
          return (
            <div key={l.key} className="flex flex-wrap items-center gap-2">
              <select
                name="productoId"
                required
                value={l.productoId}
                onChange={(e) => actualizar(l.key, { productoId: e.target.value })}
                className="min-w-0 flex-1 rounded-md border border-borde px-3 py-2 text-sm"
              >
                <option value="" disabled>
                  Selecciona un producto
                </option>
                {productos.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.nombre} — {cop.format(x.precio)} (stock {x.stock})
                  </option>
                ))}
              </select>
              <input
                name="cantidad"
                type="number"
                min={1}
                max={p?.stock}
                value={l.cantidad}
                onChange={(e) => actualizar(l.key, { cantidad: Number(e.target.value) })}
                className="w-24 rounded-md border border-borde px-3 py-2 text-sm"
              />
              <span className="w-28 text-right text-sm">{p ? cop.format(p.precio * l.cantidad) : "—"}</span>
              {lineas.length > 1 && (
                <button
                  type="button"
                  onClick={() => setLineas((ls) => ls.filter((x) => x.key !== l.key))}
                  className="text-sm text-alerta hover:underline"
                >
                  Quitar
                </button>
              )}
            </div>
          );
        })}
        <button
          type="button"
          onClick={() =>
            setLineas((ls) => [...ls, { key: contador.current++, productoId: "", cantidad: 1 }])
          }
          className="text-sm text-marca hover:underline"
        >
          Agregar otro producto
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-borde pt-4">
        <p className="text-lg font-semibold">Total: {cop.format(total)}</p>
        <button
          disabled={pendiente}
          className="rounded-md bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro disabled:opacity-60"
        >
          {pendiente ? "Guardando…" : "Crear pedido"}
        </button>
      </div>

      {estado.error && <p className="text-sm text-alerta">{estado.error}</p>}
    </form>
  );
}