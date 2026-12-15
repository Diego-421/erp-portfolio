"use client";

import { useActionState } from "react";
import { crearUsuario, type EstadoUsuario } from "./actions";

const estilo = "rounded-md border border-borde px-3 py-2 text-sm";

export default function UsuarioForm() {
  const [estado, accion, pendiente] = useActionState<EstadoUsuario, FormData>(crearUsuario, {});

  return (
    <form action={accion} className="mb-8 rounded-lg border border-borde bg-white p-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <input name="nombre" placeholder="Nombre" required className={estilo} />
        <input name="email" type="email" placeholder="Correo" required className={estilo} />
        <input
          name="password"
          type="password"
          placeholder="Contraseña (mín. 8)"
          minLength={8}
          required
          autoComplete="new-password"
          className={estilo}
        />
        <select name="rol" defaultValue="VENDEDOR" className={estilo}>
          <option value="VENDEDOR">Vendedor</option>
          <option value="ADMIN">Administrador</option>
        </select>
        <button
          disabled={pendiente}
          className="rounded-md bg-marca px-4 py-2 text-sm font-medium text-white hover:bg-marca-oscuro disabled:opacity-60"
        >
          {pendiente ? "Creando…" : "Crear usuario"}
        </button>
      </div>

      {estado.error && (
        <p role="alert" className="mt-3 text-sm text-alerta">
          {estado.error}
        </p>
      )}
      {estado.ok && <p className="mt-3 text-sm text-marca">{estado.ok}</p>}
    </form>
  );
}