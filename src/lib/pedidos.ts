export const ESTADOS = ["PENDIENTE", "PAGADO", "ENVIADO", "CANCELADO"] as const;
export type Estado = (typeof ESTADOS)[number];
export type RolPedido = "ADMIN" | "VENDEDOR";

/** Colores de la etiqueta de cada estado (en modo oscuro se adaptan solos). */
export const COLORES_ESTADO: Record<string, string> = {
  PENDIENTE: "bg-amber-100 text-amber-900",
  PAGADO: "bg-emerald-100 text-emerald-900",
  ENVIADO: "bg-sky-100 text-sky-900",
  CANCELADO: "bg-stone-200 text-stone-700",
};

/** "PAGADO" → "Pagado" */
export function etiquetaEstado(estado: string) {
  return estado.charAt(0) + estado.slice(1).toLowerCase();
}

/**
 * FLUJO DE UN PEDIDO
 *
 *   Pendiente ──► Pagado ──► Enviado      (fin del camino feliz)
 *       │            │
 *       ▼            ▼
 *   Cancelado    Cancelado                (fin)
 *
 * Cada regla indica a qué estado se puede pasar y si hace falta ser administrador.
 * Para adaptar el flujo a tu negocio, edita SOLO esta tabla.
 */
const REGLAS: Record<Estado, { a: Estado; soloAdmin: boolean }[]> = {
  PENDIENTE: [
    { a: "PAGADO", soloAdmin: false },
    { a: "CANCELADO", soloAdmin: false }, // aún no hay dinero de por medio
    // Si vendes contra entrega (se envía y luego se cobra), agrega aquí:
    // { a: "ENVIADO", soloAdmin: false },
  ],
  PAGADO: [
    { a: "ENVIADO", soloAdmin: false },
    { a: "PENDIENTE", soloAdmin: true }, // corregir un pago registrado por error
    { a: "CANCELADO", soloAdmin: true }, // implica devolver dinero: lo decide un administrador
  ],
  ENVIADO: [
    { a: "PAGADO", soloAdmin: true }, // corregir un envío marcado por error
    // No se puede cancelar: el producto ya salió. Una devolución sería otro proceso.
  ],
  CANCELADO: [],
};

function reglasDe(estado: string) {
  return REGLAS[estado as Estado] ?? [];
}

/** Estados a los que puede pasar un pedido, según su estado actual y el rol de quien lo mueve. */
export function transicionesPermitidas(desde: string, rol: RolPedido): Estado[] {
  return reglasDe(desde)
    .filter((r) => !r.soloAdmin || rol === "ADMIN")
    .map((r) => r.a);
}

/** Devuelve null si el cambio es válido, o el motivo por el que no lo es. */
export function motivoBloqueo(desde: string, hacia: string, rol: RolPedido): string | null {
  if (desde === hacia) return null;

  const regla = reglasDe(desde).find((r) => r.a === hacia);
  if (!regla) {
    if (desde === "CANCELADO") return "Un pedido cancelado no se puede reactivar";
    return `Un pedido ${etiquetaEstado(desde).toLowerCase()} no puede pasar a ${etiquetaEstado(hacia).toLowerCase()}`;
  }
  if (regla.soloAdmin && rol !== "ADMIN") return "Este cambio lo debe hacer un administrador";
  return null;
}