/** Filtro "contiene" que no distingue mayúsculas de minúsculas (PostgreSQL). */
export const contiene = (texto: string) => ({ contains: texto, mode: "insensitive" as const });