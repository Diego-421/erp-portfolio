import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./prisma/test.db" });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Se vacía todo (los hijos primero) para partir siempre del mismo estado
  await prisma.intentoLogin.deleteMany();
  await prisma.auditoria.deleteMany();
  await prisma.factura.deleteMany();
  await prisma.pedidoItem.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.gasto.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.producto.deleteMany();
  await prisma.usuario.deleteMany();

  const hash = (clave: string) => bcrypt.hash(clave, 4); // costo bajo: son datos de prueba
  await prisma.usuario.createMany({
    data: [
      { nombre: "Administrador", email: "admin@erp.test", passwordHash: await hash("Admin1234"), rol: "ADMIN" },
      { nombre: "Vendedor Demo", email: "vendedor@erp.test", passwordHash: await hash("Vendedor1234"), rol: "VENDEDOR" },
      { nombre: "Usuario Cambio", email: "cambio@erp.test", passwordHash: await hash("Cambio1234"), rol: "VENDEDOR" },
    ],
  });

  const cafe = await prisma.producto.create({ data: { nombre: "Café especial 500g", sku: "CAF-500", precio: 32000, stock: 50 } });
  const termo = await prisma.producto.create({ data: { nombre: "Termo acero 1L", sku: "TER-100", precio: 58000, stock: 20 } });
  await prisma.producto.create({ data: { nombre: "Camiseta algodón", sku: "CAM-001", precio: 45000, stock: 5 } });

  await prisma.cliente.create({ data: { nombre: "Laura Gómez", email: "laura@e2e.test", telefono: "300 123 4567" } });
  await prisma.cliente.create({ data: { nombre: "Andrés Restrepo", email: "andres@e2e.test" } });

  // Un pedido por prueba del tablero, para que ninguna dependa de otra
  const pedidos = [
    { cliente: "Cliente Tablero A", estado: "PENDIENTE", producto: cafe },
    { cliente: "Cliente Tablero B", estado: "PENDIENTE", producto: cafe },
    { cliente: "Cliente Vendedor", estado: "PAGADO", producto: termo },
    { cliente: "Cliente Enviado", estado: "ENVIADO", producto: termo },
  ];
  for (const p of pedidos) {
    const cliente = await prisma.cliente.create({
      data: { nombre: p.cliente, email: `${p.cliente.toLowerCase().replace(/\s+/g, ".")}@e2e.test` },
    });
    await prisma.pedido.create({
      data: {
        clienteId: cliente.id,
        estado: p.estado,
        items: { create: [{ productoId: p.producto.id, cantidad: 1, precio: p.producto.precio }] },
      },
    });
  }

  console.log("Base de pruebas lista ✔");
}

main().finally(() => prisma.$disconnect());