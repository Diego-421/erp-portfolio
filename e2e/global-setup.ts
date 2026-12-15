import { execSync } from "node:child_process";

// Deja la base de pruebas con las tablas al día y con los datos de siempre
export default async function globalSetup() {
  const env = { ...process.env, DATABASE_URL: "file:./prisma/test.db" };
  execSync("npx prisma migrate deploy", { stdio: "inherit", env });
  execSync("npx tsx e2e/semilla.ts", { stdio: "inherit", env });
}