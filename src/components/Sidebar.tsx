import type { Rol } from "@/lib/auth";
import BotonPaleta from "./BotonPaleta";
import Logo from "./Logo";
import MobileNav from "./MobileNav";
import type { GrupoMenu } from "./NavLinks";
import PanelMenu from "./PanelMenu";

export default function Sidebar({ usuario }: { usuario: { nombre: string; rol: Rol } }) {
  const grupos: GrupoMenu[] = [
    {
      titulo: "Gestión",
      items: [
        { href: "/", texto: "Resumen", icono: "resumen" },
        { href: "/clientes", texto: "Clientes", icono: "clientes" },
        { href: "/productos", texto: "Productos", icono: "productos" },
        { href: "/pedidos", texto: "Pedidos", icono: "pedidos" },
        { href: "/analisis", texto: "Análisis", icono: "analisis" },
      ],
    },
    ...(usuario.rol === "ADMIN"
      ? [
          {
            titulo: "Administración",
            items: [
              { href: "/finanzas", texto: "Finanzas", icono: "finanzas" },
              { href: "/usuarios", texto: "Usuarios", icono: "usuarios" },
              { href: "/auditoria", texto: "Auditoría", icono: "auditoria" },
            ],
          } satisfies GrupoMenu,
        ]
      : []),
    { titulo: "Ayuda", items: [{ href: "/manual", texto: "Manual de usuario", icono: "manual" }] },
  ];

  return (
    <>
      {/* Celular: barra superior + cajón */}
      <MobileNav>
        <PanelMenu grupos={grupos} usuario={usuario} />
      </MobileNav>

      {/* Computador y tableta: barra lateral fija */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-borde bg-white p-5 print:hidden md:flex">
        <div className="mb-5 px-1">
          <Logo />
        </div>
        <div className="mb-6">
          <BotonPaleta />
        </div>
        <PanelMenu grupos={grupos} usuario={usuario} />
      </aside>
    </>
  );
}