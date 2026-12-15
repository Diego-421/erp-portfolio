import PaletaComandos from "@/components/PaletaComandos";
import Sidebar from "@/components/Sidebar";
import { requireUser } from "@/lib/auth";
import { entradasPaleta } from "@/lib/paleta";
import BannerDemo from "@/components/BannerDemo";
import { modoDemo } from "@/lib/demo";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const usuario = await requireUser();

  return (
    // Celular: una columna (barra superior arriba, contenido debajo). Desde md: menú lateral + contenido.
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar usuario={usuario} />
      {/* min-w-0 evita que una tabla ancha estire toda la página */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 md:p-10 print:p-0">
        {modoDemo() && <BannerDemo esAdmin={usuario.rol === "ADMIN"} />}
        {children}
      </main>
      {/* Búsqueda rápida: Ctrl+K o ⌘K */}
      <PaletaComandos entradas={entradasPaleta(usuario.rol)} />
    </div>
  );
}