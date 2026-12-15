"use client";

import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";
import BotonPaleta from "./BotonPaleta";

/**
- Barra superior con botón de hamburguesa (solo en pantallas pequeñas) y un cajón lateral.
- El cajón usa el elemento <dialog> del navegador, que ya trae lo difícil resuelto:
- atrapa el foco, se cierra con Esc y deja el resto de la página inactiva.
 */
export default function MobileNav({ children }: { children: React.ReactNode }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [abierto, setAbierto] = useState(false);

  function abrir() {
    dialogo.current?.showModal();
    setAbierto(true);
  }

  function cerrar() {
    dialogo.current?.close();
  }

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-borde bg-white/85 px-4 py-2.5 backdrop-blur print:hidden md:hidden">
        <button
          type="button"
          onClick={abrir}
          aria-label="Abrir menú"
          aria-expanded={abierto}
          aria-controls="menu-movil"
          className="flex h-11 w-11 items-center justify-center rounded-md border border-borde bg-white hover:bg-papel"
        >
          <Menu size={22} aria-hidden />
        </button>
        <Logo />
        <div className="ml-auto">
          <BotonPaleta compacto />
        </div>
      </header>

      <dialog
        ref={dialogo}
        id="menu-movil"
        aria-label="Menú de navegación"
        onClose={() => setAbierto(false)}
        onClick={(e) => {
          // Un clic en el fondo oscuro (el propio <dialog>) o en cualquier enlace cierra el cajón
          if (e.target === e.currentTarget || (e.target as HTMLElement).closest("a")) cerrar();
        }}
        className="menu-movil m-0 h-dvh max-h-none w-80 max-w-[88vw] border-0 bg-white p-0 text-tinta backdrop:bg-black/50 backdrop:backdrop-blur-sm md:hidden"
      >
        <div className="flex h-full flex-col p-5">
          <div className="mb-6 flex items-center justify-between">
            <Logo />
            <button
              type="button"
              onClick={cerrar}
              aria-label="Cerrar menú"
              className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-papel"
            >
              <X size={22} aria-hidden />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}