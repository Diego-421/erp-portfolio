"use client";

import Link from "next/link";
import { useActionState } from "react";
import { guardarProducto, type EstadoProducto } from "./actions";

type Producto = { id: number; nombre: string; sku: string; precio: number; stock: number };

function Campo({
  etiqueta,
  ...props
}: { etiqueta: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={props.name} className="mb-1 block text-sm font-medium">
        {etiqueta}
      </label>
      <input
        id={props.name}
        {...props}
        className="w-full rounded-md border border-borde px-3 py-2 text-sm"
      />
    </div>
  );
}

export default function ProductoForm({ producto }: { producto?: Producto }) {
  const [estado, accion, pendiente] = useActionState<EstadoProducto, FormData>(
    guardarProducto,
    {}
  );
  const v = estado.valores;

  return (
    <form action={accion} className="space-y-4 rounded-lg border border-borde bg-white p-5">
      {producto && <input type="hidden" name="id" value={producto.id} />}

      <Campo
        etiqueta="Nombre"
        name="nombre"
        required
        defaultValue={v?.nombre ?? producto?.nombre ?? ""}
      />
      <Campo
        etiqueta="SKU (código único)"
        name="sku"
        required
        defaultValue={v?.sku ?? producto?.sku ?? ""}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          etiqueta="Precio (COP)"
          name="precio"
          type="number"
          min={1}
          step="any"
          required
          defaultValue={v?.precio ?? producto?.precio ?? ""}
        />
        <Campo
          etiqueta="Stock"
          name="stock"
          type="number"
          min={0}
          step={1}
          required
          defaultValue={v?.stock ?? producto?.stock ?? 0}
        />
      </div>

      {estado.error && (
        <p role="alert" className="text-sm text-alerta">
          {estado.error}
        </p>
      )}

      <div className="flex items-center gap-4">
        <button
          disabled={pendiente}
          className="rounded-md bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro disabled:opacity-60"
        >
          {pendiente ? "Guardando…" : producto ? "Guardar cambios" : "Crear producto"}
        </button>
        <Link href="/productos" className="text-sm text-marca hover:underline">
          Cancelar
        </Link>
      </div>
    </form>
  );
}