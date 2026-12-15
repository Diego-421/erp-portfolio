import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

// Generador pseudoaleatorio con semilla: siempre produce los mismos datos
let semilla = 7;
function azar() {
  semilla = (semilla * 16807) % 2147483647;
  return semilla / 2147483647;
}
const entre = (min: number, max: number) => Math.floor(azar() * (max - min + 1)) + min;

const PLANTILLA = [
  { concepto: "Arriendo del local", categoria: "ARRIENDO", min: 1_200_000, max: 1_200_000 },
  { concepto: "Nómina", categoria: "NOMINA", min: 2_400_000, max: 2_800_000 },
  { concepto: "Servicios públicos", categoria: "SERVICIOS", min: 180_000, max: 320_000 },
  { concepto: "Compra de mercancía", categoria: "INVENTARIO", min: 600_000, max: 1_500_000 },
  { concepto: "Publicidad en redes", categoria: "MARKETING", min: 120_000, max: 350_000 },
];

async function main() {
  if ((await prisma.gasto.count()) > 0) {
    console.log("Ya hay gastos registrados: no se crea nada.");
    return;
  }

  const ahora = new Date();
  let creados = 0;
  for (let atras = 11; atras >= 0; atras--) {
    for (const g of PLANTILLA) {
      await prisma.gasto.create({
        data: {
          fecha: new Date(ahora.getFullYear(), ahora.getMonth() - atras, entre(1, 25)),
          concepto: g.concepto,
          categoria: g.categoria,
          monto: Math.round(entre(g.min, g.max) / 1000) * 1000,
          creadoPor: "Datos de demostración",
        },
      });
      creados++;
    }
  }
  console.log(`${creados} gastos de demostración creados ✔`);
}

main().finally(() => prisma.$disconnect());