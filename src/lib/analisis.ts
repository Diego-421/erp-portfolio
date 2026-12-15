export type Metrica = "unidades" | "ingresos";

export type ItemAnalisis = {
  productoId: number;
  nombre: string;
  cantidad: number;
  precio: number;
  creadoEn: Date;
};

export type FilaProducto = {
  id: number;
  nombre: string;
  unidades: number;
  ingresos: number;
  /** El valor de la métrica elegida (unidades o ingresos) */
  valor: number;
  /** Qué parte del total de la métrica representa, de 0 a 100 */
  porcentaje: number;
};

/** Suma ventas por producto y las ordena de mayor a menor según la métrica. */
export function resumirProductos(items: ItemAnalisis[], metrica: Metrica): FilaProducto[] {
  const mapa = new Map<number, { id: number; nombre: string; unidades: number; ingresos: number }>();
  for (const it of items) {
    const fila = mapa.get(it.productoId) ?? { id: it.productoId, nombre: it.nombre, unidades: 0, ingresos: 0 };
    fila.unidades += it.cantidad;
    fila.ingresos += it.cantidad * it.precio;
    mapa.set(it.productoId, fila);
  }

  const filas = [...mapa.values()].map((f) => ({
    ...f,
    valor: metrica === "unidades" ? f.unidades : f.ingresos,
  }));
  const total = filas.reduce((acc, f) => acc + f.valor, 0);

  return filas
    .map((f) => ({ ...f, porcentaje: total > 0 ? (f.valor / total) * 100 : 0 }))
    .sort((a, b) => b.valor - a.valor || a.nombre.localeCompare(b.nombre));
}

export type Porcion = { nombre: string; valor: number; porcentaje: number };

/** Los N principales y, si hay más, el resto agrupado en "Otros". */
export function participacion(filas: FilaProducto[], top = 5): Porcion[] {
  const principales = filas
    .slice(0, top)
    .map((f) => ({ nombre: f.nombre, valor: f.valor, porcentaje: f.porcentaje }));
  const resto = filas.slice(top);
  if (resto.length === 0) return principales;

  return [
    ...principales,
    {
      nombre: "Otros",
      valor: resto.reduce((acc, f) => acc + f.valor, 0),
      porcentaje: resto.reduce((acc, f) => acc + f.porcentaje, 0),
    },
  ];
}

export type SerieEvolucion = { clave: string; nombre: string };

/** Ventas mensuales de unos productos concretos, listas para una gráfica de barras apiladas. */
export function evolucionPorProducto(
  items: ItemAnalisis[],
  ahora: Date,
  cantidadMeses: number,
  productos: { id: number; nombre: string }[],
  metrica: Metrica
) {
  const meses = Array.from({ length: cantidadMeses }, (_, i) => {
    const f = new Date(ahora.getFullYear(), ahora.getMonth() - (cantidadMeses - 1 - i), 1);
    return {
      clave: `${f.getFullYear()}-${f.getMonth()}`,
      mes: f.toLocaleDateString("es-CO", { month: "short" }).replace(".", ""),
    };
  });

  const series: SerieEvolucion[] = productos.map((p) => ({ clave: `p${p.id}`, nombre: p.nombre }));
  const datos: Record<string, string | number>[] = meses.map((m) => {
    const fila: Record<string, string | number> = { mes: m.mes };
    for (const s of series) fila[s.clave] = 0;
    return fila;
  });

  for (const it of items) {
    const clave = `p${it.productoId}`;
    if (!series.some((s) => s.clave === clave)) continue;
    const indice = meses.findIndex((m) => m.clave === `${it.creadoEn.getFullYear()}-${it.creadoEn.getMonth()}`);
    if (indice < 0) continue;
    datos[indice][clave] =
      (datos[indice][clave] as number) + (metrica === "unidades" ? it.cantidad : it.cantidad * it.precio);
  }

  return { datos, series };
}

export type NivelCobertura = "critico" | "atencion" | "ok" | "sin-ventas";

/** Días que durará el stock al ritmo de venta del periodo. null si no hubo ventas. */
export function coberturaDias(stock: number, unidades: number, dias: number): number | null {
  if (unidades <= 0 || dias <= 0) return null;
  return Math.floor(stock / (unidades / dias));
}

export function nivelCobertura(dias: number | null): NivelCobertura {
  if (dias === null) return "sin-ventas";
  if (dias <= 7) return "critico";
  if (dias <= 21) return "atencion";
  return "ok";
}

export type FilaCobertura = {
  id: number;
  nombre: string;
  stock: number;
  vendidas: number;
  dias: number | null;
  nivel: NivelCobertura;
};

const ORDEN: Record<NivelCobertura, number> = { critico: 0, atencion: 1, ok: 2, "sin-ventas": 3 };

/** Cobertura de cada producto según lo vendido en los últimos `dias` días. Los más urgentes, primero. */
export function calcularCobertura(
  productos: { id: number; nombre: string; stock: number }[],
  items: ItemAnalisis[],
  ahora: Date,
  dias = 30
): FilaCobertura[] {
  const desde = ahora.getTime() - dias * 86_400_000;
  const vendidas = new Map<number, number>();
  for (const it of items) {
    if (it.creadoEn.getTime() < desde) continue;
    vendidas.set(it.productoId, (vendidas.get(it.productoId) ?? 0) + it.cantidad);
  }

  return productos
    .map((p) => {
      const v = vendidas.get(p.id) ?? 0;
      const d = coberturaDias(p.stock, v, dias);
      return { id: p.id, nombre: p.nombre, stock: p.stock, vendidas: v, dias: d, nivel: nivelCobertura(d) };
    })
    .sort(
      (a, b) =>
        ORDEN[a.nivel] - ORDEN[b.nivel] || (a.dias ?? 0) - (b.dias ?? 0) || a.nombre.localeCompare(b.nombre)
    );
}