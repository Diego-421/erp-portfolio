"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function Buscador({ placeholder }: { placeholder: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [texto, setTexto] = useState(params.get("q") ?? "");
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(temporizador.current), []);

  function alEscribir(valor: string) {
    setTexto(valor);
    clearTimeout(temporizador.current);

    // Espera 300 ms sin teclear para no consultar la BD en cada letra
    temporizador.current = setTimeout(() => {
      const nuevos = new URLSearchParams(params.toString());
      if (valor.trim()) nuevos.set("q", valor.trim());
      else nuevos.delete("q");
      nuevos.delete("page"); // una búsqueda nueva siempre vuelve a la página 1
      const qs = nuevos.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    }, 300);
  }

  return (
    <input
      type="search"
      value={texto}
      onChange={(e) => alEscribir(e.target.value)}
      placeholder={placeholder}
      aria-label={placeholder}
      className="w-full max-w-sm rounded-md border border-borde bg-white px-3 py-2 text-sm"
    />
  );
}