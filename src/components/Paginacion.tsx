import Link from "next/link";

type Props = {
  pagina: number;
  totalPaginas: number;
  total: number;
  tamPagina: number;
  basePath: string;
  q?: string;
  /** Otros filtros de la URL que deben conservarse al cambiar de página */
  extra?: Record<string, string | undefined>;
};

export default function Paginacion({
  pagina,
  totalPaginas,
  total,
  tamPagina,
  basePath,
  q,
  extra,
}: Props) {
  if (total === 0) return null;

  const href = (p: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    for (const [clave, valor] of Object.entries(extra ?? {})) {
      if (valor) sp.set(clave, valor);
    }
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const desde = (pagina - 1) * tamPagina + 1;
  const hasta = Math.min(pagina * tamPagina, total);
  const boton = "rounded-md border border-borde bg-white px-3 py-1.5";

  return (
    <nav aria-label="Paginación" className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
      <p className="text-tinta/70">
        Mostrando {desde}–{hasta} de {total}
      </p>
      <div className="flex items-center gap-3">
        {pagina > 1 ? (
          <Link href={href(pagina - 1)} className={`${boton} hover:bg-papel`}>
            Anterior
          </Link>
        ) : (
          <span className={`${boton} opacity-40`}>Anterior</span>
        )}
        <span>
          Página {pagina} de {totalPaginas}
        </span>
        {pagina < totalPaginas ? (
          <Link href={href(pagina + 1)} className={`${boton} hover:bg-papel`}>
            Siguiente
          </Link>
        ) : (
          <span className={`${boton} opacity-40`}>Siguiente</span>
        )}
      </div>
    </nav>
  );
}