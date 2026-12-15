import type { Metadata } from "next";
// Tipografías autoalojadas (no se descargan de Google)
import "@fontsource-variable/manrope";
import "@fontsource-variable/fraunces";
import "./globals.css";

export const metadata: Metadata = {
  title: "ERP Portfolio",
  description: "Sistema de gestión empresarial: clientes, productos y pedidos",
};

// Se ejecuta antes de pintar la página para evitar un destello blanco al cargar en modo oscuro.
// Usa la preferencia guardada; si no hay, la del sistema operativo.
const scriptTema = `try{var t=localStorage.getItem("tema");if(t==="oscuro"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: el script de arriba cambia la clase de <html> antes de que React cargue
    <html lang="es" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}