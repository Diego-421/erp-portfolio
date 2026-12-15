import "dotenv/config";
import { reiniciarDemo } from "../src/lib/demo-datos";
import { crearPrisma } from "../src/lib/crear-prisma";

const prisma = crearPrisma();

reiniciarDemo(prisma)
  .then((r) => console.log("Demostración lista ✔", r.resumen))
  .finally(() => prisma.$disconnect());