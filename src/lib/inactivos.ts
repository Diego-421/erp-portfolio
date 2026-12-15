export type ClienteActividad = {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  empresa: string | null;
  creadoEn: Date;
  /** Pedidos no cancelados del cliente */
  compras: { fecha: Date; total: number }[];
};

export type ClienteInactivo = {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  empresa: string | null;
  ultimaCompra: Date;
  diasSinComprar: number;
  pedidos: number;
  gastado: number;
};

export type ClienteSinCompras = {
  id: number;
  nombre: string;
  email: string;
  telefono: string | null;
  empresa: string | null;
  diasRegistrado: number;
};

const diasEntre = (desde: Date, hasta: Date) => Math.floor((hasta.getTime() - desde.getTime()) / 86_400_000);

/**
 * Separa a los clientes que dejaron de comprar (los que más gastaron, primero)
 * de los que se registraron hace tiempo y nunca han comprado.
 */
export function clasificarClientes(clientes: ClienteActividad[], ahora: Date, dias: number) {
  const inactivos: ClienteInactivo[] = [];
  const sinCompras: ClienteSinCompras[] = [];

  for (const c of clientes) {
    if (c.compras.length === 0) {
      const antiguedad = diasEntre(c.creadoEn, ahora);
      if (antiguedad >= dias) {
        sinCompras.push({
          id: c.id,
          nombre: c.nombre,
          email: c.email,
          telefono: c.telefono,
          empresa: c.empresa,
          diasRegistrado: antiguedad,
        });
      }
      continue;
    }

    const ultimaCompra = c.compras.reduce((max, x) => (x.fecha > max ? x.fecha : max), c.compras[0].fecha);
    const diasSinComprar = diasEntre(ultimaCompra, ahora);
    if (diasSinComprar >= dias) {
      inactivos.push({
        id: c.id,
        nombre: c.nombre,
        email: c.email,
        telefono: c.telefono,
        empresa: c.empresa,
        ultimaCompra,
        diasSinComprar,
        pedidos: c.compras.length,
        gastado: c.compras.reduce((acc, x) => acc + x.total, 0),
      });
    }
  }

  inactivos.sort((a, b) => b.gastado - a.gastado || b.diasSinComprar - a.diasSinComprar);
  sinCompras.sort((a, b) => b.diasRegistrado - a.diasRegistrado);
  return { inactivos, sinCompras };
}