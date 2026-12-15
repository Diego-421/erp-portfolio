export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { validarEntorno } = await import("./lib/entorno");
  const { errores, avisos } = validarEntorno(process.env);

  for (const aviso of avisos) console.warn(`[configuración] ${aviso}`);

  if (errores.length > 0) {
    const mensaje = `Configuración inválida:\n- ${errores.join("\n- ")}`;
    // En producción la app no arranca; en desarrollo solo se avisa para no frenarte
    if (process.env.NODE_ENV === "production") throw new Error(mensaje);
    console.error(`[configuración] ${mensaje}`);
  }
}