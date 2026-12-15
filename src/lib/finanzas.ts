export const CATEGORIAS_GASTO = [
  { clave: "INVENTARIO", nombre: "Compra de inventario" },
  { clave: "ARRIENDO", nombre: "Arriendo" },
  { clave: "NOMINA", nombre: "Nómina" },
  { clave: "SERVICIOS", nombre: "Servicios públicos" },
  { clave: "MARKETING", nombre: "Publicidad" },
  { clave: "TRANSPORTE", nombre: "Transporte" },
  { clave: "IMPUESTOS", nombre: "Impuestos" },
  { clave: "OTROS", nombre: "Otros" },
] as const;

export type CategoriaGasto = (typeof CATEGORIAS_GASTO)[number]["clave"];

export const CLAVES_GASTO = CATEGORIAS_GASTO.map((c) => c.clave) as [CategoriaGasto, ...CategoriaGasto[]];

export const nombreCategoria = (clave: string) =>
  CATEGORIAS_GASTO.find((c) => c.clave === clave)?.nombre ?? clave;

/** Separa un total que ya incluye IVA en subtotal + IVA (en pesos, sin decimales). */
export function desglosarIva(total: number, porcentaje: number) {
  const subtotal = Math.round(total / (1 + porcentaje / 100));
  return { subtotal, iva: total - subtotal, total };
}

/** 12 → "F-000012" */
export function formatearNumeroFactura(numero: number) {
  return `F-${String(numero).padStart(6, "0")}`;
}

export type Movimiento = { fecha: Date; monto: number };

export type MesFinanzas = {
  clave: string;
  etiqueta: string;
  /** Lo cobrado en el mes, con IVA incluido */
  ingresos: number;
  /** IVA contenido en esos ingresos (no es ingreso del negocio: se le debe a la DIAN) */
  iva: number;
  ingresosNetos: number;
  gastos: number;
  utilidad: number;
  /** Utilidad como % de los ingresos netos; null si no hubo ingresos */
  margen: number | null;
};

/** Ingresos, gastos y utilidad mes a mes (el último mes es el de `ahora`). */
export function resumenMensualFinanzas(
  ingresos: Movimiento[],
  gastos: Movimiento[],
  ahora: Date,
  cantidadMeses: number,
  ivaPorcentaje: number
): MesFinanzas[] {
  const meses = Array.from({ length: cantidadMeses }, (_, i) => {
    const f = new Date(ahora.getFullYear(), ahora.getMonth() - (cantidadMeses - 1 - i), 1);
    const corto = f.toLocaleDateString("es-CO", { month: "short" }).replace(".", "");
    return {
      clave: `${f.getFullYear()}-${f.getMonth()}`,
      // con más de 6 meses se agrega el año para no confundir
      etiqueta: cantidadMeses > 6 ? `${corto} ${String(f.getFullYear()).slice(2)}` : corto,
      ingresos: 0,
      gastos: 0,
    };
  });

  const buscar = (d: Date) => meses.find((m) => m.clave === `${d.getFullYear()}-${d.getMonth()}`);
  for (const m of ingresos) {
    const mes = buscar(m.fecha);
    if (mes) mes.ingresos += m.monto;
  }
  for (const m of gastos) {
    const mes = buscar(m.fecha);
    if (mes) mes.gastos += m.monto;
  }

  return meses.map((m) => {
    const { subtotal, iva } = desglosarIva(m.ingresos, ivaPorcentaje);
    const utilidad = subtotal - m.gastos;
    return {
      clave: m.clave,
      etiqueta: m.etiqueta,
      ingresos: m.ingresos,
      iva,
      ingresosNetos: subtotal,
      gastos: m.gastos,
      utilidad,
      margen: subtotal > 0 ? (utilidad / subtotal) * 100 : null,
    };
  });
}

export function totalesFinanzas(meses: MesFinanzas[]) {
  const t = meses.reduce(
    (acc, m) => ({
      ingresos: acc.ingresos + m.ingresos,
      iva: acc.iva + m.iva,
      ingresosNetos: acc.ingresosNetos + m.ingresosNetos,
      gastos: acc.gastos + m.gastos,
      utilidad: acc.utilidad + m.utilidad,
    }),
    { ingresos: 0, iva: 0, ingresosNetos: 0, gastos: 0, utilidad: 0 }
  );
  return { ...t, margen: t.ingresosNetos > 0 ? (t.utilidad / t.ingresosNetos) * 100 : null };
}

export type FilaCategoria = { categoria: string; nombre: string; total: number; porcentaje: number };

export function gastosPorCategoria(gastos: { categoria: string; monto: number }[]): FilaCategoria[] {
  const mapa = new Map<string, number>();
  for (const g of gastos) mapa.set(g.categoria, (mapa.get(g.categoria) ?? 0) + g.monto);
  const total = [...mapa.values()].reduce((a, b) => a + b, 0);

  return [...mapa.entries()]
    .map(([categoria, suma]) => ({
      categoria,
      nombre: nombreCategoria(categoria),
      total: suma,
      porcentaje: total > 0 ? (suma / total) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre));
}

export type TramoCobro = { etiqueta: string; cantidad: number; total: number };

/** Cuentas por cobrar (pedidos pendientes) agrupadas por antigüedad. */
export function antiguedadCuentas(pendientes: { total: number; creadoEn: Date }[], ahora: Date): TramoCobro[] {
  const tramos: TramoCobro[] = [
    { etiqueta: "Hasta 7 días", cantidad: 0, total: 0 },
    { etiqueta: "De 8 a 30 días", cantidad: 0, total: 0 },
    { etiqueta: "Más de 30 días", cantidad: 0, total: 0 },
  ];
  for (const p of pendientes) {
    const dias = Math.floor((ahora.getTime() - p.creadoEn.getTime()) / 86_400_000);
    const tramo = dias <= 7 ? tramos[0] : dias <= 30 ? tramos[1] : tramos[2];
    tramo.cantidad += 1;
    tramo.total += p.total;
  }
  return tramos;
}