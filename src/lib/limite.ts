export const MAX_INTENTOS_CORREO = 5;
export const MAX_INTENTOS_IP = 20;
export const VENTANA_MINUTOS = 15;

/** Decide si hay que bloquear según los intentos fallidos recientes. No toca la base de datos. */
export function evaluarBloqueo(intentos: Date[], ahora: Date, maximo: number, ventanaMin = VENTANA_MINUTOS) {
  const ventana = ventanaMin * 60_000;
  const recientes = intentos
    .filter((i) => i.getTime() > ahora.getTime() - ventana)
    .sort((a, b) => a.getTime() - b.getTime());

  if (recientes.length < maximo) {
    return { bloqueado: false, restantes: maximo - recientes.length, reintentarEnSegundos: 0 };
  }

  // Se libera cuando vence el intento que deja la cuenta por debajo del máximo
  const quedeVencer = recientes[recientes.length - maximo];
  const segundos = Math.ceil((quedeVencer.getTime() + ventana - ahora.getTime()) / 1000);
  return { bloqueado: true, restantes: 0, reintentarEnSegundos: Math.max(1, segundos) };
}

export function mensajeBloqueo(segundos: number) {
  const minutos = Math.ceil(segundos / 60);
  return `Demasiados intentos fallidos. Inténtalo de nuevo en ${minutos} ${minutos === 1 ? "minuto" : "minutos"}.`;
}