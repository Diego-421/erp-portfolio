import { contiene } from "@/lib/busqueda";
import { aTexto, leerFecha, rangoDeFechas } from "./fechas";
import { CATEGORIAS_GASTO } from "./finanzas";
import { leerBusqueda } from "./paginacion";

function leerRango(desdeRaw?: string, hastaRaw?: string) {
  let desde = leerFecha(desdeRaw);
  let hasta = leerFecha(hastaRaw);
  if (desde && hasta && desde > hasta) [desde, hasta] = [hasta, desde]; // rango invertido: se corrige
  return {
    desde,
    hasta,
    desdeTexto: desde ? aTexto(desde) : "",
    hastaTexto: hasta ? aTexto(hasta) : "",
  };
}

// ---------- Gastos ----------
export type ParamsGasto = { q?: string; categoria?: string; desde?: string; hasta?: string; page?: string };

export function leerFiltrosGasto(sp: ParamsGasto) {
  return {
    q: leerBusqueda(sp.q),
    categoria: CATEGORIAS_GASTO.find((c) => c.clave === sp.categoria)?.clave,
    ...leerRango(sp.desde, sp.hasta),
  };
}
export type FiltrosGasto = ReturnType<typeof leerFiltrosGasto>;

export function whereGasto(f: FiltrosGasto) {
  const fecha = rangoDeFechas(f.desde, f.hasta);
  return {
    ...(f.categoria ? { categoria: f.categoria } : {}),
    ...(fecha ? { fecha } : {}),
    ...(f.q ? { OR: [{ concepto: contiene(f.q) }, { proveedor: contiene(f.q) }] } : {}),
  };
}

export function paramsGasto(f: FiltrosGasto) {
  const p: Record<string, string> = {};
  if (f.q) p.q = f.q;
  if (f.categoria) p.categoria = f.categoria;
  if (f.desdeTexto) p.desde = f.desdeTexto;
  if (f.hastaTexto) p.hasta = f.hastaTexto;
  return p;
}

// ---------- Facturas ----------
export type ParamsFactura = { q?: string; estado?: string; desde?: string; hasta?: string; page?: string };
const ESTADOS_FACTURA = ["EMITIDA", "ANULADA"] as const;

export function leerFiltrosFactura(sp: ParamsFactura) {
  return {
    q: leerBusqueda(sp.q),
    estado: ESTADOS_FACTURA.find((e) => e === sp.estado),
    ...leerRango(sp.desde, sp.hasta),
  };
}
export type FiltrosFactura = ReturnType<typeof leerFiltrosFactura>;

export function whereFactura(f: FiltrosFactura) {
  const fecha = rangoDeFechas(f.desde, f.hasta);
  // "F-000012" o "12" buscan por número de factura; el resto, por nombre del cliente
  const numero = Number(f.q.replace(/\D/g, ""));
  return {
    ...(f.estado ? { estado: f.estado } : {}),
    ...(fecha ? { fecha } : {}),
    ...(f.q
      ? {
          OR: [
            { clienteNombre: contiene(f.q) },
            ...(Number.isInteger(numero) && numero > 0 ? [{ numero }] : []),
          ],
        }
      : {}),
  };
}

export function paramsFactura(f: FiltrosFactura) {
  const p: Record<string, string> = {};
  if (f.q) p.q = f.q;
  if (f.estado) p.estado = f.estado;
  if (f.desdeTexto) p.desde = f.desdeTexto;
  if (f.hastaTexto) p.hasta = f.hastaTexto;
  return p;
}