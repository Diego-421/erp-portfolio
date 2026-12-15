"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  ClipboardList,
  Landmark,
  LayoutDashboard,
  Package,
  ScrollText,
  ShieldCheck,
  Users,
} from "lucide-react";

const ICONOS = {
  resumen: LayoutDashboard,
  clientes: Users,
  productos: Package,
  pedidos: ClipboardList,
  analisis: BarChart3,
  finanzas: Landmark,
  usuarios: ShieldCheck,
  auditoria: ScrollText,
  manual: BookOpen,
} as const;

export type Icono = keyof typeof ICONOS;
export type ItemMenu = { href: string; texto: string; icono: Icono };
export type GrupoMenu = { titulo: string; items: ItemMenu[] };

export default function NavLinks({ grupos }: { grupos: GrupoMenu[] }) {
  const ruta = usePathname();

  return (
    <nav aria-label="Principal" className="space-y-6">
      {grupos.map((grupo) => (
        <div key={grupo.titulo}>
          <p className="mb-2 px-3 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-suave">
            {grupo.titulo}
          </p>
          <ul className="space-y-1">
            {grupo.items.map((e) => {
              const activo = e.href === "/" ? ruta === "/" : ruta.startsWith(e.href);
              const Icono = ICONOS[e.icono];
              return (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    aria-current={activo ? "page" : undefined}
                    className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[0.95rem] transition-colors ${
                      activo
                        ? "bg-marca/10 font-semibold text-marca"
                        : "text-tinta/80 hover:bg-papel hover:text-tinta"
                    }`}
                  >
                    {activo && (
                      <span aria-hidden className="absolute -left-5 bottom-2 top-2 w-1 rounded-r-full bg-marca" />
                    )}
                    <Icono size={19} strokeWidth={activo ? 2.3 : 1.9} aria-hidden />
                    {e.texto}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}