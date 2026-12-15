import { contiene } from "@/lib/busqueda";
import { ESTADOS } from "@/lib/pedidos";
import { leerBusqueda } from "@/lib/paginacion";
import { aTexto, leerFecha } from "@/lib/fechas";

export type ParamsPedidos = {
  q?: string;
  estado?: string;
  desde?: string;
  hasta?: string;
  page?: string;
};

/** Lee y valida los filtros que llegan por la URL. Todo lo inválido se ignora. */
export function leerFiltros(sp: ParamsPedidos) {
  const q = leerBusqueda(sp.q);
  const estado = ESTADOS.find((e) => e === sp.estado);

  let desde = leerFecha(sp.desde);
  let hasta = leerFecha(sp.hasta);
  if (desde && hasta && desde > hasta) [desde, hasta] = [hasta, desde]; // rango invertido: se corrige

  return {
    q,
    estado,
    desde,
    hasta,
    desdeTexto: desde ? aTexto(desde) : "",
    hastaTexto: hasta ? aTexto(hasta) : "",
  };
}

export type FiltrosPedidos = ReturnType<typeof leerFiltros>;

function diaSiguiente(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
}

/** Condición de Prisma para los filtros. La usan la página y la exportación a CSV. */
export function construirWhere(f: FiltrosPedidos) {
  // Búsqueda: nombre del cliente o número de pedido (acepta "12" o "#12")
  const numero = Number(f.q.replace("#", ""));

  return {
    ...(f.estado ? { estado: f.estado } : {}),
    ...(f.desde || f.hasta
      ? {
          creadoEn: {
            ...(f.desde ? { gte: f.desde } : {}),
            // "hasta" es inclusivo: llega hasta el final de ese día
            ...(f.hasta ? { lt: diaSiguiente(f.hasta) } : {}),
          },
        }
      : {}),
    ...(f.q
      ? {
          OR: [
            { cliente: { nombre: contiene(f.q) } },
            { items: { some: { producto: { nombre: contiene(f.q) } } } },
            ...(Number.isInteger(numero) && numero > 0 ? [{ id: numero }] : []),
          ],
        }
      : {}),
  };
}

/** Solo los filtros activos, listos para armar un enlace. */
export function paramsActivos(f: FiltrosPedidos) {
  const p: Record<string, string> = {};
  if (f.q) p.q = f.q;
  if (f.estado) p.estado = f.estado;
  if (f.desdeTexto) p.desde = f.desdeTexto;
  if (f.hastaTexto) p.hasta = f.hastaTexto;
  return p;
}