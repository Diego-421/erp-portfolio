import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { reiniciarDemo } from "../src/lib/demo-datos";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL ?? "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

reiniciarDemo(prisma)
  .then((r) => console.log("Demostración lista ✔", r.resumen))
  .finally(() => prisma.$disconnect());