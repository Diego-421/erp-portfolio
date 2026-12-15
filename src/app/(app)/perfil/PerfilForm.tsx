"use client";

import { useActionState } from "react";
import { cambiarMiPassword, type EstadoPassword } from "./actions";

const campo = "w-full rounded-md border border-borde px-3 py-2.5 text-sm";

export default function PerfilForm() {
  const [estado, accion, pendiente] = useActionState<EstadoPassword, FormData>(cambiarMiPassword, {});

  return (
    <form action={accion} className="space-y-4">
      <div>
        <label htmlFor="actual" className="mb-1 block text-sm font-medium">
          Contraseña actual
        </label>
        <input id="actual" name="actual" type="password" required autoComplete="current-password" className={campo} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="nueva" className="mb-1 block text-sm font-medium">
            Nueva contraseña
          </label>
          <input id="nueva" name="nueva" type="password" required autoComplete="new-password" className={campo} />
          <p className="mt-1 text-xs text-suave">Mínimo 8 caracteres, con al menos una letra y un número.</p>
        </div>
        <div>
          <label htmlFor="confirmar" className="mb-1 block text-sm font-medium">
            Confirmar nueva contraseña
          </label>
          <input id="confirmar" name="confirmar" type="password" required autoComplete="new-password" className={campo} />
        </div>
      </div>

      {estado.error && (
        <p role="alert" className="rounded-md bg-alerta/10 px-3 py-2 text-sm text-alerta">
          {estado.error}
        </p>
      )}
      {estado.ok && (
        <p role="status" className="rounded-md bg-marca/10 px-3 py-2 text-sm text-marca">
          {estado.ok}
        </p>
      )}

      <button
        disabled={pendiente}
        className="rounded-md bg-marca px-4 py-2.5 text-sm font-medium text-white hover:bg-marca-oscuro disabled:opacity-60"
      >
        {pendiente ? "Guardando…" : "Cambiar contraseña"}
      </button>
    </form>
  );
}