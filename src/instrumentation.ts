export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  // Los servidores (como Vercel) trabajan en UTC, pero el negocio usa hora de Colombia para los
  // límites de día y de mes. Se asigna sin condición porque muchos servidores ya traen TZ=UTC definida.
  process.env.TZ = process.env.ZONA_HORARIA ?? "America/Bogota";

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