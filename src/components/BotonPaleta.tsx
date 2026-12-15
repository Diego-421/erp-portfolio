"use client";

import { Search } from "lucide-react";

/** Botón que abre la paleta de comandos (también se abre con Ctrl+K o ⌘K). */
export default function BotonPaleta({ compacto = false }: { compacto?: boolean }) {
  const abrir = () => window.dispatchEvent(new Event("abrir-paleta"));

  if (compacto) {
    return (
      <button
        type="button"
        onClick={abrir}
        aria-label="Buscar"
        className="grid h-11 w-11 place-items-center rounded-md border border-borde bg-white hover:bg-papel"
      >
        <Search size={20} aria-hidden />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={abrir}
      className="flex w-full items-center gap-2 rounded-lg border border-borde bg-papel/60 px-3 py-2.5 text-sm text-suave hover:bg-papel"
    >
      <Search size={16} aria-hidden />
      <span className="flex-1 text-left">Buscar…</span>
      <kbd className="rounded border border-borde bg-white px-1.5 py-0.5 text-[0.7rem] font-semibold">Ctrl K</kbd>
    </button>
  );
}