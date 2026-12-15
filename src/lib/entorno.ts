type Entorno = Record<string, string | undefined>;

// Textos que delatan un valor de ejemplo copiado de un tutorial
const EJEMPLOS = /aqui[-\s_]?va|cambia[-\s_]?esto|changeme|ejemplo|example|tu[-\s_]secreto/i;

/** Revisa las variables de entorno. Los errores impiden arrancar en producción; los avisos solo se muestran. */
export function validarEntorno(env: Entorno) {
  const errores: string[] = [];
  const avisos: string[] = [];
  const produccion = env.NODE_ENV === "production";

  const secreto = env.SESSION_SECRET ?? "";
  if (!secreto) {
    errores.push(
      "Falta SESSION_SECRET. Genera uno con: node -e \"console.log(require('crypto').randomBytes(32).toString('base64'))\""
    );
  } else {
    if (secreto.length < 32) errores.push("SESSION_SECRET es demasiado corto (mínimo 32 caracteres).");
    if (EJEMPLOS.test(secreto)) errores.push("SESSION_SECRET parece un texto de ejemplo: genera uno aleatorio.");
  }

  if (!env.DATABASE_URL) {
    if (produccion) errores.push("Falta DATABASE_URL.");
    else avisos.push("Falta DATABASE_URL: la aplicación no podrá conectarse a la base de datos.");
  }

  if (produccion && env.MOSTRAR_CUENTAS_DEMO === "true") {
    avisos.push("Las cuentas de demostración están visibles en el login (MOSTRAR_CUENTAS_DEMO=true).");
  }

  return { errores, avisos };
}