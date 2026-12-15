import { describe, expect, it } from "vitest";
import {
  calcularCobertura,
  coberturaDias,
  evolucionPorProducto,
  nivelCobertura,
  participacion,
  resumirProductos,
  type ItemAnalisis,
} from "./analisis";

const ahora = new Date(2026, 11, 15);

const item = (productoId: number, nombre: string, cantidad: number, precio: number, fecha: Date): ItemAnalisis => ({
  productoId,
  nombre,
  cantidad,
  precio,
  creadoEn: fecha,
});

describe("resumirProductos", () => {
  const items = [
    item(1, "Café", 10, 1000, new Date(2026, 11, 1)),
    item(1, "Café", 5, 1000, new Date(2026, 10, 1)),
    item(2, "Termo", 3, 50000, new Date(2026, 11, 2)),
  ];

  it("suma unidades e ingresos por producto", () => {
    const r = resumirProductos(items, "unidades");
    expect(r.find((f) => f.id === 1)).toMatchObject({ unidades: 15, ingresos: 15000 });
    expect(r.find((f) => f.id === 2)).toMatchObject({ unidades: 3, ingresos: 150000 });
  });

  it("ordena según la métrica elegida", () => {
    expect(resumirProductos(items, "unidades")[0].nombre).toBe("Café");
    expect(resumirProductos(items, "ingresos")[0].nombre).toBe("Termo");
  });

  it("los porcentajes suman 100", () => {
    const total = resumirProductos(items, "ingresos").reduce((acc, f) => acc + f.porcentaje, 0);
    expect(total).toBeCloseTo(100);
  });

  it("sin ventas devuelve una lista vacía", () => {
    expect(resumirProductos([], "unidades")).toEqual([]);
  });
});

describe("participacion", () => {
  const filas = resumirProductos(
    [1, 2, 3, 4].map((i) => item(i, `P${i}`, i, 100, new Date(2026, 11, 1))),
    "unidades"
  );

  it("agrupa lo que sobra en 'Otros'", () => {
    const r = participacion(filas, 2);
    expect(r.map((p) => p.nombre)).toEqual(["P4", "P3", "Otros"]);
    expect(r[2].valor).toBe(3);
  });

  it("si caben todos, no crea 'Otros'", () => {
    expect(participacion(filas, 5).some((p) => p.nombre === "Otros")).toBe(false);
  });
});

describe("evolucionPorProducto", () => {
  const items = [
    item(1, "Café", 4, 1000, new Date(2026, 11, 3)),
    item(1, "Café", 6, 1000, new Date(2026, 10, 3)),
    item(2, "Termo", 9, 500, new Date(2026, 11, 4)),
    item(3, "Otro", 99, 500, new Date(2026, 11, 4)), // no está en la lista pedida
    item(1, "Café", 50, 1000, new Date(2026, 3, 4)), // fuera de los 6 meses
  ];
  const r = evolucionPorProducto(items, ahora, 6, [{ id: 1, nombre: "Café" }, { id: 2, nombre: "Termo" }], "unidades");

  it("devuelve un punto por mes", () => {
    expect(r.datos).toHaveLength(6);
  });

  it("suma por producto en cada mes", () => {
    expect(r.datos[5]).toMatchObject({ p1: 4, p2: 9 });
    expect(r.datos[4]).toMatchObject({ p1: 6, p2: 0 });
  });

  it("ignora productos no pedidos y ventas fuera del periodo", () => {
    const total = r.datos.reduce((acc, f) => acc + (f.p1 as number) + (f.p2 as number), 0);
    expect(total).toBe(19);
    expect(r.series.map((s) => s.clave)).toEqual(["p1", "p2"]);
  });

  it("con la métrica de ingresos multiplica por el precio", () => {
    const ing = evolucionPorProducto(items, ahora, 6, [{ id: 2, nombre: "Termo" }], "ingresos");
    expect(ing.datos[5].p2).toBe(4500);
  });
});

describe("cobertura de stock", () => {
  it("calcula cuántos días dura el stock al ritmo del periodo", () => {
    expect(coberturaDias(30, 30, 30)).toBe(30); // 1 unidad por día
    expect(coberturaDias(10, 60, 30)).toBe(5); // 2 por día
  });

  it("sin ventas no se puede estimar", () => {
    expect(coberturaDias(10, 0, 30)).toBeNull();
  });

  it("sin stock se agota hoy", () => {
    expect(coberturaDias(0, 30, 30)).toBe(0);
  });

  it("clasifica por urgencia", () => {
    expect(nivelCobertura(7)).toBe("critico");
    expect(nivelCobertura(8)).toBe("atencion");
    expect(nivelCobertura(21)).toBe("atencion");
    expect(nivelCobertura(22)).toBe("ok");
    expect(nivelCobertura(null)).toBe("sin-ventas");
  });

  it("ordena lo más urgente primero y deja al final lo que no se vende", () => {
    const productos = [
      { id: 1, nombre: "Lento", stock: 500 },
      { id: 2, nombre: "Urgente", stock: 3 },
      { id: 3, nombre: "Parado", stock: 10 },
    ];
    const items = [
      item(1, "Lento", 10, 1, new Date(2026, 11, 10)),
      item(2, "Urgente", 30, 1, new Date(2026, 11, 10)),
    ];
    const r = calcularCobertura(productos, items, ahora, 30);
    expect(r.map((f) => f.nombre)).toEqual(["Urgente", "Lento", "Parado"]);
    expect(r[0].nivel).toBe("critico");
    expect(r[2].nivel).toBe("sin-ventas");
  });

  it("las ventas anteriores al periodo no cuentan", () => {
    const r = calcularCobertura(
      [{ id: 1, nombre: "A", stock: 10 }],
      [item(1, "A", 100, 1, new Date(2026, 5, 1))],
      ahora,
      30
    );
    expect(r[0].nivel).toBe("sin-ventas");
  });
});