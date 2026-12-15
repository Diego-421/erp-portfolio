import { execSync } from "node:child_process";
import { Client } from "pg";

const URL_PRUEBAS = process.env.E2E_DATABASE_URL ?? "postgresql://erp:erp@localhost:5432/erp_test";

// Deja la base de pruebas creada, con las tablas al día y con los datos de siempre
export default async function globalSetup() {
  // 1) Crea la base de pruebas si no existe (se conecta a la base de mantenimiento "postgres")
  const nombre = new URL(URL_PRUEBAS).pathname.slice(1);
  const mantenimiento = new URL(URL_PRUEBAS);
  mantenimiento.pathname = "/postgres";

  const cliente = new Client({ connectionString: mantenimiento.toString() });
  await cliente.connect().catch(() => {
    throw new Error("No se pudo conectar a PostgreSQL. ¿Está encendido? Ejecuta: docker compose up -d");
  });
  const existe = await cliente.query("SELECT 1 FROM pg_database WHERE datname = $1", [nombre]);
  if (existe.rowCount === 0) await cliente.query(`CREATE DATABASE "${nombre}"`);
  await cliente.end();

  // 2) Tablas al día y datos fijos (la semilla vacía todo antes de insertar)
  const env = { ...process.env, DATABASE_URL: URL_PRUEBAS };
  execSync("npx prisma migrate deploy", { stdio: "inherit", env });
  execSync("npx tsx e2e/semilla.ts", { stdio: "inherit", env });
}