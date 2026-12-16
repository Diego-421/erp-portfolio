import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/demo.ts",
  },
  datasource: {
    // Para migrar se usa DIRECT_URL (conexión directa) si existe; la aplicación usa DATABASE_URL.
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "postgresql://erp:erp@localhost:5432/erp",
  },
});