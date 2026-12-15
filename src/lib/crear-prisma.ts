import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

/** Crea un cliente de Prisma conectado a PostgreSQL. También lo usan los scripts de `prisma/` y `e2e/`. */
export function crearPrisma(connectionString = process.env.DATABASE_URL) {
  if (!connectionString) {
    throw new Error("Falta DATABASE_URL: define la conexión a PostgreSQL en el archivo .env");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}