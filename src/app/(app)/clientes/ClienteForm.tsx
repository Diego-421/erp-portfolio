"use client";

import { useActionState } from "react";
import { crearCliente, type EstadoCliente } from "./actions";

const campo = "rounded-md border border-borde px-3 py-2.5 text-sm";

export default function ClienteForm() {
  const [estado, accion, pendiente] = useActionState<EstadoCliente, FormData>(crearCliente, {});
  const v = estado.valores;

  return (
    <form action={accion} className="mb-8 rounded-xl border border-borde bg-white p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input name="nombre" placeholder="Nombre" aria-label="Nombre" required defaultValue={v?.nombre} className={campo} />
        <input name="email" type="email" placeholder="Correo" aria-label="Correo" required defaultValue={v?.email} className={campo} />
        <input name="telefono" type="tel" placeholder="Teléfono (WhatsApp)" aria-label="Teléfono" defaultValue={v?.telefono} className={campo} />
        <input name="empresa" placeholder="Empresa (opcional)" aria-label="Empresa" defaultValue={v?.empresa} className={campo} />
        <button
          disabled={pendiente}
          className="rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro disabled:opacity-60"
        >
          {pendiente ? "Guardando…" : "Agregar cliente"}
        </button>
      </div>

      {estado.error && (
        <p role="alert" className="mt-3 text-sm text-alerta">
          {estado.error}
        </p>
      )}
      {estado.ok && (
        <p role="status" className="mt-3 text-sm text-marca">
          {estado.ok}
        </p>
      )}
    </form>
  );
}