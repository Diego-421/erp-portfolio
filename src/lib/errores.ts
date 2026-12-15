/** ¿El error es una violación de dato único (p. ej. un correo repetido)? Es el código P2002 de Prisma. */
export function esViolacionUnica(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}