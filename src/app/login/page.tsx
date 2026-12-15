import { redirect } from "next/navigation";
import { BarChart3, Check, ShieldCheck, Boxes } from "lucide-react";
import { usuarioActual } from "@/lib/auth";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import LoginForm, { type CuentaDemo } from "./LoginForm";

// Cuentas de prueba para que quien visite el portafolio pueda entrar con un clic.
// Solo se envían al navegador si en .env pones MOSTRAR_CUENTAS_DEMO="true".
const CUENTAS_DEMO: CuentaDemo[] = [
  { rol: "ADMIN", email: "admin@erp.local", password: "Admin1234" },
  { rol: "VENDEDOR", email: "vendedor@erp.local", password: "Vendedor1234" },
];

const puntos = [
  { icono: Boxes, texto: "Inventario y pedidos conectados: el stock se ajusta solo" },
  { icono: BarChart3, texto: "Panel con ventas, tendencias y alertas de stock bajo" },
  { icono: ShieldCheck, texto: "Roles, permisos y registro de auditoría completo" },
];

export default async function LoginPage() {
  if (await usuarioActual()) redirect("/");

  const cuentasDemo = process.env.MOSTRAR_CUENTAS_DEMO === "true" ? CUENTAS_DEMO : [];

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Panel de marca (solo pantallas grandes) */}
      <aside className="grano relative hidden overflow-hidden bg-[linear-gradient(145deg,#072a24_0%,#0f5c4d_60%,#15806e_100%)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#d9822b]/25 blur-3xl" />

        <div className="relative">
          <Logo claro />
        </div>

        <div className="relative max-w-lg">
          <h2 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight">
            Tu negocio, claro de un vistazo.
          </h2>
          <p className="mt-5 text-lg text-white/75">
            Clientes, productos y pedidos en un solo lugar, con permisos por rol y un registro de todo lo que ocurre.
          </p>
          <ul className="mt-8 space-y-4">
            {puntos.map(({ icono: Icono, texto }) => (
              <li key={texto} className="flex items-center gap-3 text-white/90">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/12 ring-1 ring-white/20">
                  <Icono size={18} aria-hidden />
                </span>
                {texto}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative flex items-center gap-2 text-sm text-white/60">
          <Check size={14} aria-hidden /> Proyecto de portafolio · Next.js, TypeScript, Tailwind y Prisma
        </p>
      </aside>

      {/* Formulario */}
      <main className="relative flex items-center justify-center p-6">
        <div className="absolute right-4 top-4">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl">Bienvenido de nuevo</h1>
          <p className="mb-8 mt-2 text-suave">Ingresa con tu cuenta para continuar.</p>
          <LoginForm cuentasDemo={cuentasDemo} />
        </div>
      </main>
    </div>
  );
}