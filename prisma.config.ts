import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/demo.ts",
  },
  datasource: {
    // El valor de respaldo coincide con docker-compose.yml, para que `prisma generate` funcione sin .env
    url: process.env.DATABASE_URL ?? "postgresql://erp:erp@localhost:5432/erp",
  },
});