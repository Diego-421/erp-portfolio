import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

// Generador pseudoaleatorio con semilla: siempre produce los mismos datos
let semilla = 42;
function azar() {
  semilla = (semilla * 16807) % 2147483647;
  return semilla / 2147483647;
}
const entre = (min: number, max: number) => Math.floor(azar() * (max - min + 1)) + min;

const ESTADOS = ["PAGADO", "PAGADO", "PAGADO", "ENVIADO", "ENVIADO", "PENDIENTE", "CANCELADO"];

async function main() {
  const clientes = await prisma.cliente.findMany();
  const productos = await prisma.producto.findMany();
  if (clientes.length === 0 || productos.length === 0) {
    throw new Error("Primero crea clientes y productos (npm run db:seed).");
  }

  const ahora = new Date();
  let creados = 0;

  // De hace 5 meses hasta el mes actual, con ventas que van creciendo
  for (let atras = 5; atras >= 0; atras--) {
    const cantidadPedidos = entre(5, 9) + (5 - atras);
    for (let i = 0; i < cantidadPedidos; i++) {
      const diaMax = atras === 0 ? Math.max(1, ahora.getDate()) : 28;
      const fecha = new Date(
        ahora.getFullYear(),
        ahora.getMonth() - atras,
        entre(1, diaMax),
        entre(8, 18),
        entre(0, 59)
      );
      const elegidos = [...productos].sort(() => azar() - 0.5).slice(0, entre(1, 3));

      await prisma.pedido.create({
        data: {
          clienteId: clientes[entre(0, clientes.length - 1)].id,
          estado: ESTADOS[entre(0, ESTADOS.length - 1)],
          creadoEn: fecha,
          items: {
            create: elegidos.map((p) => ({
              productoId: p.id,
              cantidad: entre(1, 6),
              precio: p.precio,
            })),
          },
        },
      });
      creados++;
    }
  }
  console.log(`${creados} pedidos de demostración creados ✔`);
}

main().finally(() => prisma.$disconnect());