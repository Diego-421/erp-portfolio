"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

// Se entera cuando alguien cambia la clase "dark" de <html>
function suscribir(avisar: () => void) {
  const observador = new MutationObserver(avisar);
  observador.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observador.disconnect();
}

const esOscuro = () => document.documentElement.classList.contains("dark");

export default function ThemeToggle({ className = "" }: { className?: string }) {
  // En el servidor no se conoce el tema: se asume claro y el cliente corrige al hidratar
  const oscuro = useSyncExternalStore(suscribir, esOscuro, () => false);

  function alternar() {
    const nuevo = !esOscuro();
    document.documentElement.classList.toggle("dark", nuevo);
    try {
      localStorage.setItem("tema", nuevo ? "oscuro" : "claro");
    } catch {
      // si el navegador bloquea el almacenamiento, el cambio vale solo para esta visita
    }
  }

  const etiqueta = oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={oscuro}
      aria-label={etiqueta}
      title={etiqueta}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-md border border-borde bg-white hover:bg-papel ${className}`}
    >
      {oscuro ? <Sun size={18} aria-hidden /> : <Moon size={18} aria-hidden />}
    </button>
  );
}