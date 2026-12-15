import Link from "next/link";
import { Columns3, List } from "lucide-react";

/** Selector entre la vista de lista y la de tablero de los pedidos. */
export default function TabsPedidos({ activa }: { activa: "lista" | "tablero" }) {
  const base = "inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors";
  const sí = "bg-white text-marca shadow-sm";
  const no = "text-suave hover:text-tinta";

  return (
    <nav aria-label="Vista de pedidos" className="inline-flex gap-1 rounded-lg border border-borde bg-papel/60 p-1">
      <Link href="/pedidos" aria-current={activa === "lista" ? "page" : undefined} className={`${base} ${activa === "lista" ? sí : no}`}>
        <List size={16} aria-hidden /> Lista
      </Link>
      <Link
        href="/pedidos/tablero"
        aria-current={activa === "tablero" ? "page" : undefined}
        className={`${base} ${activa === "tablero" ? sí : no}`}
      >
        <Columns3 size={16} aria-hidden /> Tablero
      </Link>
    </nav>
  );
}

