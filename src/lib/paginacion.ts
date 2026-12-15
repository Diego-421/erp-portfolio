export const TAM_PAGINA = 10;

/** Limpia el texto de búsqueda que llega por la URL. */
export function leerBusqueda(raw?: string) {
  return (raw ?? "").trim().slice(0, 80);
}

/** Calcula qué registros mostrar. Si piden una página que no existe, usa la última. */
export function datosPagina(total: number, raw?: string, tam = TAM_PAGINA) {
  const pedida = Number(raw);
  const valida = Number.isInteger(pedida) && pedida > 0 ? pedida : 1;
  const totalPaginas = Math.max(1, Math.ceil(total / tam));
  const pagina = Math.min(valida, totalPaginas);
  return { pagina, totalPaginas, skip: (pagina - 1) * tam, take: tam };
}