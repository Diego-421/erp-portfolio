import Link from "next/link";
import { FileText, Landmark, Receipt } from "lucide-react";

export default function TabsFinanzas({ activa }: { activa: "resumen" | "gastos" | "facturas" }) {
  const base = "inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors";
  const si = "bg-white text-marca shadow-sm";
  const no = "text-suave hover:text-tinta";
  const pestanas = [
    { clave: "resumen", href: "/finanzas", texto: "Resumen", Icono: Landmark },
    { clave: "gastos", href: "/finanzas/gastos", texto: "Gastos", Icono: Receipt },
    { clave: "facturas", href: "/finanzas/facturas", texto: "Facturas", Icono: FileText },
  ] as const;

  return (
    <nav aria-label="Secciones de finanzas" className="inline-flex gap-1 rounded-lg border border-borde bg-papel/60 p-1">
      {pestanas.map(({ clave, href, texto, Icono }) => (
        <Link
          key={clave}
          href={href}
          aria-current={activa === clave ? "page" : undefined}
          className={`${base} ${activa === clave ? si : no}`}
        >
          <Icono size={16} aria-hidden /> {texto}
        </Link>
      ))}
    </nav>
  );
}