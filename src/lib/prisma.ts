import type { PrismaClient } from "@/generated/prisma/client";
import { crearPrisma } from "@/lib/crear-prisma";

// Evita crear múltiples conexiones por el hot-reload en desarrollo
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? crearPrisma();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;