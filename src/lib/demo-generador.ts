export const PRODUCTOS_DEMO = [
  { nombre: "Café especial 500g", sku: "CAF-500", precio: 32000, stock: 120 },
  { nombre: "Camiseta algodón", sku: "CAM-001", precio: 45000, stock: 60 },
  { nombre: "Termo acero 1L", sku: "TER-100", precio: 58000, stock: 8 }, // stock bajo a propósito: se ve la alerta
  { nombre: "Gorra bordada", sku: "GOR-010", precio: 28000, stock: 45 },
  { nombre: "Morral urbano", sku: "MOR-020", precio: 89000, stock: 30 },
  { nombre: "Botella deportiva", sku: "BOT-030", precio: 24000, stock: 14 },
];

// Teléfonos ficticios (300 000 00xx). Algunos clientes no tienen, para mostrar ese caso.
export const CLIENTES_DEMO: { nombre: string; email: string; telefono: string | null; empresa: string | null }[] = [
  { nombre: "Laura Gómez", email: "laura@demo.co", telefono: "300 000 0001", empresa: "Café del Valle" },
  { nombre: "Andrés Restrepo", email: "andres@demo.co", telefono: "300 000 0002", empresa: "AndinaTex" },
  { nombre: "Camila Ortiz", email: "camila@demo.co", telefono: "300 000 0003", empresa: null },
  { nombre: "Julián Mejía", email: "julian@demo.co", telefono: "300 000 0004", empresa: "Mejía e Hijos" },
  { nombre: "Valentina Ruiz", email: "valentina@demo.co", telefono: "300 000 0005", empresa: null },
  { nombre: "Sebastián Parra", email: "sebastian@demo.co", telefono: null, empresa: "Parra Logística" },
  { nombre: "Daniela Castaño", email: "daniela@demo.co", telefono: "300 000 0007", empresa: "Castaño Diseño" },
  { nombre: "Mateo Salazar", email: "mateo@demo.co", telefono: null, empresa: null },
  { nombre: "Isabela Duque", email: "isabela@demo.co", telefono: "300 000 0009", empresa: "Duque y Cía." },
  { nombre: "Tomás Giraldo", email: "tomas@demo.co", telefono: null, empresa: "Giraldo Eventos" },
];

export type EstadoDemo = "PENDIENTE" | "PAGADO" | "ENVIADO" | "CANCELADO";

export type PedidoDemo = {
  /** Posición del cliente en CLIENTES_DEMO */
  cliente: number;
  fecha: Date;
  estado: EstadoDemo;
  /** `producto` es la posición en PRODUCTOS_DEMO */
  lineas: { producto: number; cantidad: number }[];
};

export type GastoDemo = { fecha: Date; concepto: string; categoria: string; monto: number };

const DIA = 86_400_000;

// Generador pseudoaleatorio con semilla: siempre produce los mismos datos
function aleatorio(semilla: number) {
  let s = semilla;
  const azar = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const entre = (min: number, max: number) => Math.floor(azar() * (max - min + 1)) + min;
  return { azar, entre };
}

/**
 * Pedidos de los últimos ~6 meses. Los primeros `inactivos` clientes dejaron de comprar hace más de 100 días,
 * los demás compraron hace poco, y hay dos pedidos pendientes de más de 30 días (cuentas por cobrar vencidas).
 */
export function generarPedidosDemo(
  ahora: Date,
  totalClientes: number,
  totalProductos: number,
  inactivos = 3
): PedidoDemo[] {
  const { azar, entre } = aleatorio(2026);
  const pedidos: PedidoDemo[] = [];

  const fechaHace = (dias: number) => new Date(ahora.getTime() - dias * DIA - entre(0, 8) * 3_600_000);

  const lineas = () => {
    const cuantas = entre(1, 3);
    const elegidos = new Set<number>();
    while (elegidos.size < cuantas) elegidos.add(entre(0, totalProductos - 1));
    return [...elegidos].map((producto) => ({ producto, cantidad: entre(1, 5) }));
  };

  const estadoPara = (dias: number): EstadoDemo => {
    if (dias > 45) return azar() < 0.1 ? "CANCELADO" : "ENVIADO";
    const r = azar();
    if (dias <= 7) return r < 0.45 ? "PENDIENTE" : r < 0.75 ? "PAGADO" : r < 0.95 ? "ENVIADO" : "CANCELADO";
    return r < 0.1 ? "PENDIENTE" : r < 0.35 ? "PAGADO" : r < 0.9 ? "ENVIADO" : "CANCELADO";
  };

  for (let c = 0; c < totalClientes; c++) {
    if (c < inactivos) {
      for (let i = entre(2, 4); i > 0; i--) {
        const dias = entre(100, 170);
        pedidos.push({ cliente: c, fecha: fechaHace(dias), estado: estadoPara(dias), lineas: lineas() });
      }
      continue;
    }

    const cantidad = entre(4, 9);
    for (let i = 0; i < cantidad; i++) {
      // El primero es reciente (así el cliente figura como activo); los demás se reparten con más peso en lo reciente
      const dias = i === 0 ? entre(1, 20) : Math.floor(azar() ** 1.5 * 170);
      pedidos.push({ cliente: c, fecha: fechaHace(dias), estado: estadoPara(dias), lineas: lineas() });
    }
  }

  for (const dias of [33, 41]) {
    const c = inactivos + (dias % Math.max(1, totalClientes - inactivos));
    pedidos.push({ cliente: c, fecha: fechaHace(dias), estado: "PENDIENTE", lineas: lineas() });
  }

  return pedidos.sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
}

const PLANTILLA_GASTOS = [
  { concepto: "Arriendo del local", categoria: "ARRIENDO", min: 1_200_000, max: 1_200_000 },
  { concepto: "Nómina", categoria: "NOMINA", min: 2_400_000, max: 2_800_000 },
  { concepto: "Servicios públicos", categoria: "SERVICIOS", min: 180_000, max: 320_000 },
  { concepto: "Compra de mercancía", categoria: "INVENTARIO", min: 600_000, max: 1_500_000 },
  { concepto: "Publicidad en redes", categoria: "MARKETING", min: 120_000, max: 350_000 },
];

/** Gastos de los últimos 12 meses (nunca con fecha futura). */
export function generarGastosDemo(ahora: Date): GastoDemo[] {
  const { entre } = aleatorio(7);
  const gastos: GastoDemo[] = [];

  for (let atras = 11; atras >= 0; atras--) {
    for (const g of PLANTILLA_GASTOS) {
      const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - atras, entre(1, 25));
      if (fecha.getTime() > ahora.getTime()) continue;
      gastos.push({
        fecha,
        concepto: g.concepto,
        categoria: g.categoria,
        monto: Math.round(entre(g.min, g.max) / 1000) * 1000,
      });
    }
  }
  return gastos;
}