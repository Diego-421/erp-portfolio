"use client";

import { useActionState, useState } from "react";
import { ShieldCheck, Store } from "lucide-react";
import { iniciarSesion, type EstadoLogin } from "./actions";

export type CuentaDemo = { rol: "ADMIN" | "VENDEDOR"; email: string; password: string };

const ROLES = [
  {
    clave: "ADMIN",
    nombre: "Administrador",
    descripcion: "Acceso total: productos, usuarios, auditoría y eliminación de registros.",
    icono: ShieldCheck,
  },
  {
    clave: "VENDEDOR",
    nombre: "Vendedor",
    descripcion: "Operación diaria: clientes, pedidos y consulta de productos.",
    icono: Store,
  },
] as const;

const campo = "w-full rounded-md border border-borde px-3.5 py-3";

export default function LoginForm({ cuentasDemo }: { cuentasDemo: CuentaDemo[] }) {
  const [estado, accion, pendiente] = useActionState<EstadoLogin, FormData>(iniciarSesion, {});
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <>
      <form action={accion} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
            Correo
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={campo}
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
            Contraseña
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={campo}
          />
        </div>

        {estado.error && (
          <p role="alert" className="rounded-md bg-alerta/10 px-3 py-2 text-sm text-alerta">
            {estado.error}
          </p>
        )}

        <button
          disabled={pendiente}
          className="w-full rounded-md bg-marca px-4 py-3 font-semibold text-white hover:bg-marca-oscuro disabled:opacity-60"
        >
          {pendiente ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <section aria-labelledby="roles" className="mt-10">
        <h2 id="roles" className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-suave">
          Roles del sistema
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ROLES.map(({ clave, nombre, descripcion, icono: Icono }) => {
            const demo = cuentasDemo.find((c) => c.rol === clave);
            return (
              <li key={clave} className="flex flex-col rounded-xl border border-borde bg-white/60 p-4">
                <span className="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-marca/10 text-marca">
                  <Icono size={18} aria-hidden />
                </span>
                <p className="font-semibold">{nombre}</p>
                <p className="mt-1 flex-1 text-sm text-suave">{descripcion}</p>
                {demo && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(demo.email);
                      setPassword(demo.password);
                    }}
                    className="mt-3 self-start text-sm font-medium text-marca hover:underline"
                  >
                    Usar cuenta demo
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}