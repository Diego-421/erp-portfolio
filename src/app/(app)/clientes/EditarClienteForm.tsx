"use client";

import { useActionState } from "react";
import { actualizarCliente, type EstadoCliente } from "./actions";

const campo = "w-full rounded-md border border-borde px-3 py-2.5 text-sm";

export default function EditarClienteForm({
  cliente,
}: {
  cliente: { id: number; nombre: string; email: string; telefono: string | null; empresa: string | null };
}) {
  const [estado, accion, pendiente] = useActionState<EstadoCliente, FormData>(actualizarCliente, {});
  const v = estado.valores;

  return (
    <form action={accion} className="space-y-4 border-t border-borde px-6 py-5">
      <input type="hidden" name="id" value={cliente.id} />
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">
          <span className="mb-1 block text-suave">Nombre</span>
          <input name="nombre" required defaultValue={v?.nombre ?? cliente.nombre} className={campo} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Correo</span>
          <input name="email" type="email" required defaultValue={v?.email ?? cliente.email} className={campo} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Teléfono (WhatsApp)</span>
          <input name="telefono" type="tel" defaultValue={v?.telefono ?? cliente.telefono ?? ""} className={campo} />
        </label>
        <label className="text-sm">
          <span className="mb-1 block text-suave">Empresa</span>
          <input name="empresa" defaultValue={v?.empresa ?? cliente.empresa ?? ""} className={campo} />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button
          disabled={pendiente}
          className="rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro disabled:opacity-60"
        >
          {pendiente ? "Guardando…" : "Guardar cambios"}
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