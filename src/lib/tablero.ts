export type Tarjeta = {
  id: number;
  clienteId: number;
  cliente: string;
  total: number;
  unidades: number;
  productos: string[];
  fecha: string;
};

export type Columna = {
  estado: string;
  /** Cuántos pedidos hay en total con ese estado (puede ser más que las tarjetas mostradas) */
  total: number;
  tarjetas: Tarjeta[];
};

/** Mueve una tarjeta a otra columna (queda de primera). No modifica lo que recibe. */
export function moverTarjeta(columnas: Columna[], id: number, destino: string): Columna[] {
  const origen = columnas.find((c) => c.tarjetas.some((t) => t.id === id));
  const tarjeta = origen?.tarjetas.find((t) => t.id === id);
  if (!origen || !tarjeta || origen.estado === destino) return columnas;
  if (!columnas.some((c) => c.estado === destino)) return columnas;

  return columnas.map((c) => {
    if (c.estado === origen.estado) {
      return { ...c, total: c.total - 1, tarjetas: c.tarjetas.filter((t) => t.id !== id) };
    }
    if (c.estado === destino) {
      return { ...c, total: c.total + 1, tarjetas: [tarjeta, ...c.tarjetas] };
    }
    return c;
  });
}