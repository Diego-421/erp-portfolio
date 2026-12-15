import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.pedidoItem.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.producto.deleteMany();

  const clientes = await Promise.all([
    prisma.cliente.create({ data: { nombre: "Laura Gómez", email: "laura@cafedelvalle.co", empresa: "Café del Valle", telefono: "3001234567" } }),
    prisma.cliente.create({ data: { nombre: "Andrés Restrepo", email: "andres@andinatex.co", empresa: "AndinaTex" } }),
    prisma.cliente.create({ data: { nombre: "Camila Ortiz", email: "camila@ortizdesign.co" } }),
  ]);

  const productos = await Promise.all([
    prisma.producto.create({ data: { nombre: "Café especial 500g", sku: "CAF-500", precio: 32000, stock: 120 } }),
    prisma.producto.create({ data: { nombre: "Camiseta algodón", sku: "CAM-001", precio: 45000, stock: 60 } }),
    prisma.producto.create({ data: { nombre: "Termo acero 1L", sku: "TER-100", precio: 58000, stock: 8 } }),
  ]);

  await prisma.pedido.create({
    data: {
      clienteId: clientes[0].id,
      estado: "PAGADO",
      items: { create: [{ productoId: productos[0].id, cantidad: 10, precio: 32000 }] },
    },
  });

  console.log("Datos de ejemplo creados ✔");
}

main().finally(() => prisma.$disconnect());
