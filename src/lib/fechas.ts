/** Fecha local en formato AAAA-MM-DD (el que usan los <input type="date">). */
export function aTexto(d: Date) {
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

/** Fecha y hora local: 2026-12-07 14:30 */
export function aTextoConHora(d: Date) {
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${aTexto(d)} ${hh}:${mm}`;
}

const FORMATO_FECHA = /^\d{4}-\d{2}-\d{2}$/;

/** Convierte "2026-12-07" en fecha local; devuelve null si no es una fecha real. */
export function leerFecha(raw?: string) {
  if (!raw || !FORMATO_FECHA.test(raw)) return null;
  const [a, m, d] = raw.split("-").map(Number);
  const fecha = new Date(a, m - 1, d);
  const existe = fecha.getFullYear() === a && fecha.getMonth() === m - 1 && fecha.getDate() === d;
  return existe ? fecha : null;
}

/** Condición de Prisma para un rango de fechas. "hasta" es inclusivo (llega al final de ese día). */
export function rangoDeFechas(desde: Date | null, hasta: Date | null) {
  if (!desde && !hasta) return undefined;
  return {
    ...(desde ? { gte: desde } : {}),
    ...(hasta ? { lt: new Date(hasta.getFullYear(), hasta.getMonth(), hasta.getDate() + 1) } : {}),
  };
}