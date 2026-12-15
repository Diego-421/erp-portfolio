/** Devuelve null si la contraseña es aceptable, o el motivo por el que no lo es. */
export function validarPassword(nueva: string): string | null {
  if (nueva.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
  // bcrypt solo usa los primeros 72 bytes: más largo no aporta seguridad
  if (new TextEncoder().encode(nueva).length > 72) return "La contraseña es demasiado larga (máximo 72 caracteres).";
  if (!/[A-Za-z]/.test(nueva) || !/\d/.test(nueva)) return "Usa al menos una letra y un número.";
  return null;
}