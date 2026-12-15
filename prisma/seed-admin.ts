import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

const usuarios = [
  { nombre: "Administrador", email: "admin@erp.local", password: "Admin1234", rol: "ADMIN" },
  { nombre: "Vendedor Demo", email: "vendedor@erp.local", password: "Vendedor1234", rol: "VENDEDOR" },
];

async function main() {
  for (const u of usuarios) {
    await prisma.usuario.upsert({
      where: { email: u.email },
      update: {},
      create: {
        nombre: u.nombre,
        email: u.email,
        rol: u.rol,
        passwordHash: await bcrypt.hash(u.password, 10),
      },
    });
  }
  console.log("Usuarios de prueba listos ✔");
}

main().finally(() => prisma.$disconnect());