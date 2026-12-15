import { requireUser } from "@/lib/auth";
import { iniciales } from "@/lib/texto";
import ConfirmButton from "@/components/ConfirmButton";
import { cerrarTodasLasSesiones } from "./actions";
import PerfilForm from "./PerfilForm";
import { modoDemo } from "@/lib/demo";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const usuario = await requireUser();

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-3xl sm:text-4xl">Mi perfil</h1>

      <section className="flex items-center gap-5 rounded-2xl border border-borde bg-white p-6">
        <span
          aria-hidden
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#0f5c4d,#15806e)] font-display text-2xl font-semibold text-white"
        >
          {iniciales(usuario.nombre)}
        </span>
        <div className="min-w-0">
          <p className="text-lg font-semibold">{usuario.nombre}</p>
          <p className="text-sm text-suave">{usuario.email}</p>
          <p className="text-sm text-suave">{usuario.rol === "ADMIN" ? "Administrador" : "Vendedor"}</p>
        </div>
      </section>

      {modoDemo() ? (
        <p className="rounded-2xl border border-borde bg-white p-6 text-sm text-suave">
          En la versión de demostración no se puede cambiar la contraseña ni cerrar sesiones en otros dispositivos.
        </p>
      ) : (
        <>
          <section className="rounded-2xl border border-borde bg-white p-6">
            <h2 className="mb-4 text-sm font-semibold">Cambiar contraseña</h2>
            <PerfilForm />
          </section>

          <section className="rounded-2xl border border-borde bg-white p-6">
            <h2 className="text-sm font-semibold">Seguridad de la sesión</h2>
            <p className="mt-1 text-sm text-suave">
              Si usaste un computador que no es tuyo, o crees que alguien más entró a tu cuenta, cierra todas tus sesiones.
            </p>
            <form action={cerrarTodasLasSesiones} className="mt-4">
              <ConfirmButton
                mensaje="¿Cerrar sesión en todos tus dispositivos? Tendrás que volver a entrar."
                className="rounded-md border border-borde bg-white px-4 py-2.5 text-sm font-medium text-alerta hover:bg-papel"
              >
                Cerrar sesión en todos los dispositivos
              </ConfirmButton>
            </form>
          </section>
        </>
      )}
    </div>
  );
}