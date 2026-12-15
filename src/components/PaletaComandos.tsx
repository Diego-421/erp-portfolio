"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search } from "lucide-react";
import { filtrarEntradas, type EntradaPaleta } from "@/lib/paleta";

type Remoto = { tipo: string; titulo: string; detalle: string; href: string };

/**
 * Buscador rápido (Ctrl+K o ⌘K): salta a una página, ejecuta una acción
 * o encuentra clientes, productos y pedidos mientras escribes.
 */
export default function PaletaComandos({ entradas }: { entradas: EntradaPaleta[] }) {
  const router = useRouter();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [consulta, setConsulta] = useState("");
  const [remotos, setRemotos] = useState<Remoto[]>([]);
  const [activo, setActivo] = useState(0);

  // Abrir con el atajo de teclado o con el botón del menú
  useEffect(() => {
    const abrir = () => {
      if (!dialogo.current?.open) dialogo.current?.showModal();
    };
    const alTeclear = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        abrir();
      }
    };
    window.addEventListener("keydown", alTeclear);
    window.addEventListener("abrir-paleta", abrir);
    return () => {
      window.removeEventListener("keydown", alTeclear);
      window.removeEventListener("abrir-paleta", abrir);
    };
  }, []);

  // Busca en la base de datos (con una pausa de 200 ms para no consultar en cada letra)
  useEffect(() => {
    const texto = consulta.trim();
    if (texto.length < 2) return;
    const controlador = new AbortController();
    const temporizador = setTimeout(async () => {
      try {
        const r = await fetch(`/api/buscar?q=${encodeURIComponent(texto)}`, { signal: controlador.signal });
        if (r.ok) setRemotos(await r.json());
      } catch {
        // búsqueda cancelada o sin conexión: se ignora
      }
    }, 200);
    return () => {
      clearTimeout(temporizador);
      controlador.abort();
    };
  }, [consulta]);

  const locales = useMemo(() => filtrarEntradas(entradas, consulta), [entradas, consulta]);
  const hayConsulta = consulta.trim().length >= 2;
  const resultados: EntradaPaleta[] = [
    ...locales,
    ...(hayConsulta ? remotos : []).map((r, i) => ({
      id: `r-${i}`,
      texto: r.titulo,
      detalle: r.detalle,
      href: r.href,
      grupo: r.tipo,
    })),
  ];
  const indice = Math.min(activo, Math.max(resultados.length - 1, 0));

  // Mantiene visible la opción marcada al navegar con el teclado
  useEffect(() => {
    document.getElementById(`opcion-${indice}`)?.scrollIntoView({ block: "nearest" });
  }, [indice]);

  function ir(entrada: EntradaPaleta | undefined) {
    if (!entrada) return;
    dialogo.current?.close();
    router.push(entrada.href);
  }

  return (
    <dialog
      ref={dialogo}
      aria-label="Búsqueda rápida"
      onClose={() => {
        setConsulta("");
        setRemotos([]);
        setActivo(0);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dialogo.current?.close(); // clic en el fondo
      }}
      className="mx-auto mb-auto mt-[12vh] w-[min(40rem,92vw)] rounded-2xl border border-borde bg-white p-0 text-tinta shadow-lg backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 border-b border-borde px-4">
        <Search size={18} className="shrink-0 text-suave" aria-hidden />
        <input
          value={consulta}
          onChange={(e) => {
            setConsulta(e.target.value);
            setActivo(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActivo(Math.min(indice + 1, resultados.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActivo(Math.max(indice - 1, 0));
            } else if (e.key === "Enter") {
              e.preventDefault();
              ir(resultados[indice]);
            }
          }}
          placeholder="Buscar páginas, clientes, productos o pedidos…"
          aria-label="Buscar"
          role="combobox"
          aria-expanded
          aria-controls="paleta-lista"
          aria-activedescendant={resultados.length > 0 ? `opcion-${indice}` : undefined}
          className="w-full border-0 bg-transparent py-4 text-base outline-none"
        />
        <kbd className="shrink-0 rounded border border-borde px-1.5 py-0.5 text-[0.7rem] font-semibold text-suave">Esc</kbd>
      </div>

      {resultados.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-suave">Sin resultados para “{consulta.trim()}”.</p>
      ) : (
        <ul id="paleta-lista" role="listbox" aria-label="Resultados" className="max-h-[50vh] overflow-y-auto p-2">
          {resultados.map((e, i) => {
            const nuevoGrupo = i === 0 || resultados[i - 1].grupo !== e.grupo;
            return (
              <li key={e.id} role="presentation">
                {nuevoGrupo && (
                  <p className="px-3 pb-1 pt-3 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-suave">
                    {e.grupo}
                  </p>
                )}
                <div
                  id={`opcion-${i}`}
                  role="option"
                  aria-selected={i === indice}
                  onClick={() => ir(e)}
                  onMouseMove={() => setActivo(i)}
                  className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 ${
                    i === indice ? "bg-marca/10 text-marca" : ""
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{e.texto}</span>
                    {e.detalle && <span className="block truncate text-xs text-suave">{e.detalle}</span>}
                  </span>
                  {i === indice && <CornerDownLeft size={15} className="shrink-0" aria-hidden />}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="border-t border-borde px-4 py-2.5 text-xs text-suave">
        ↑ ↓ para moverte · Enter para abrir · Esc para cerrar
      </p>
    </dialog>
  );
}