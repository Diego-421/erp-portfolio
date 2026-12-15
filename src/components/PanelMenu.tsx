import { LogOut } from "lucide-react";
import { cerrarSesionAction } from "@/app/login/actions";
import type { Rol } from "@/lib/auth";
import { iniciales } from "@/lib/texto";
import NavLinks, { type GrupoMenu } from "./NavLinks";
import ThemeToggle from "./ThemeToggle";
import Link from "next/link";

/** Contenido del menú: lo comparten la barra lateral (computador) y el cajón (celular). */
export default function PanelMenu({
  grupos,
  usuario,
}: {
  grupos: GrupoMenu[];
  usuario: { nombre: string; rol: Rol };
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <NavLinks grupos={grupos} />

      <div className="mt-auto pt-6">
        <div className="rounded-xl border border-borde bg-papel/60 p-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#0f5c4d,#15806e)] text-sm font-semibold text-white"
            >
              {iniciales(usuario.nombre)}
            </span>
            <div className="min-w-0">
              <Link href="/perfil" title="Mi perfil y contraseña" className="block truncate text-sm font-semibold hover:underline">
                {usuario.nombre}
              </Link>
              <p className="text-xs text-suave">{usuario.rol === "ADMIN" ? "Administrador" : "Vendedor"}</p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <ThemeToggle />
            <form action={cerrarSesionAction} className="flex-1">
              <button className="flex h-10 w-full items-center justify-center gap-2 rounded-md border border-borde bg-white px-3 text-sm hover:bg-papel">
                <LogOut size={16} aria-hidden />
                Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}