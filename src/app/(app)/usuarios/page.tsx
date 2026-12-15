import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import UsuarioForm from "./UsuarioForm";
import { actualizarRol, alternarActivo, cambiarPassword } from "./actions";
import { modoDemo } from "@/lib/demo";

export const dynamic = "force-dynamic";

const etiquetaRol = { ADMIN: "Administrador", VENDEDOR: "Vendedor" } as const;

export default async function UsuariosPage() {
  const admin = await requireRole("ADMIN");
  const usuarios = await prisma.usuario.findMany({ orderBy: { creadoEn: "asc" } });

  return (
    <section className="max-w-7xl">
      <h1 className="mb-6 text-2xl font-semibold">Usuarios</h1>

      {modoDemo() && (
        <p className="mb-4 rounded-md bg-amber-100 px-4 py-3 text-sm text-amber-900">
          En la versión de demostración los cambios en usuarios están desactivados.
        </p>
      )}

      <fieldset disabled={modoDemo()} className="contents">
        <UsuarioForm />

        <div className="overflow-x-auto rounded-lg border border-borde bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-borde bg-papel">
              <tr>
                <th className="px-4 py-3 font-medium">Usuario</th>
                <th className="px-4 py-3 font-medium">Rol</th>
                <th className="px-4 py-3 font-medium">Estado</th>
                <th className="px-4 py-3 font-medium">Nueva contraseña</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const soyYo = u.id === admin.id;
                return (
                  <tr key={u.id} className="border-b border-borde align-middle last:border-0">
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {u.nombre} {soyYo && <span className="text-xs text-tinta/70">(tú)</span>}
                      </p>
                      <p className="text-tinta/70">{u.email}</p>
                    </td>

                    <td className="px-4 py-3">
                      {soyYo ? (
                        etiquetaRol[u.rol as keyof typeof etiquetaRol]
                      ) : (
                        <form action={actualizarRol} className="flex items-center gap-2">
                          <input type="hidden" name="id" value={u.id} />
                          <select
                            name="rol"
                            defaultValue={u.rol}
                            className="rounded-md border border-borde px-2 py-1 text-sm"
                          >
                            <option value="VENDEDOR">Vendedor</option>
                            <option value="ADMIN">Administrador</option>
                          </select>
                          <button className="text-marca hover:underline">Guardar</button>
                        </form>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      {soyYo ? (
                        "Activo"
                      ) : (
                        <form action={alternarActivo} className="flex items-center gap-3">
                          <input type="hidden" name="id" value={u.id} />
                          <span className={u.activo ? "" : "text-alerta"}>
                            {u.activo ? "Activo" : "Desactivado"}
                          </span>
                          <button className="text-marca hover:underline">
                            {u.activo ? "Desactivar" : "Activar"}
                          </button>
                        </form>
                      )}
                    </td>

                    <td className="px-4 py-3">
                      <form action={cambiarPassword} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={u.id} />
                        <input
                          name="password"
                          type="password"
                          placeholder="Mín. 8"
                          minLength={8}
                          required
                          autoComplete="new-password"
                          className="w-28 rounded-md border border-borde px-2 py-1 text-sm"
                        />
                        <button className="text-marca hover:underline">Cambiar</button>
                      </form>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </fieldset>
    </section>
  );
}