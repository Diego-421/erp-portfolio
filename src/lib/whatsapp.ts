/**
 * Deja un teléfono listo para WhatsApp (solo dígitos, con código de país).
 * "300 123 4567" → "573001234567". Devuelve null si no parece un número válido.
 */
export function normalizarTelefono(telefono: string | null | undefined, codigoPais = "57"): string | null {
  if (!telefono) return null;
  let digitos = telefono.replace(/\D/g, "");
  if (digitos.startsWith("00")) digitos = digitos.slice(2);

  if (digitos.length === 10) return codigoPais + digitos; // número local
  if (digitos.length >= 11 && digitos.length <= 15) return digitos; // ya trae el código de país
  return null;
}

/** Enlace que abre WhatsApp con el mensaje escrito; null si el cliente no tiene teléfono válido. */
export function enlaceWhatsApp(telefono: string | null | undefined, mensaje: string, codigoPais = "57") {
  const numero = normalizarTelefono(telefono, codigoPais);
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}` : null;
}

export function mensajePedido(datos: {
  negocio: string;
  cliente: string;
  pedidoId: number;
  estado: string;
  total: string;
  lineas: string[];
}) {
  return [
    `Hola ${datos.cliente}, te escribimos de ${datos.negocio}.`,
    "",
    `Este es el resumen de tu pedido #${datos.pedidoId}:`,
    ...datos.lineas.map((l) => `• ${l}`),
    "",
    `Total: ${datos.total}`,
    `Estado: ${datos.estado}`,
    "",
    "¡Gracias por tu compra!",
  ].join("\n");
}

export function mensajeFactura(datos: { negocio: string; cliente: string; numero: string; total: string }) {
  return `Hola ${datos.cliente}, te escribimos de ${datos.negocio}. Te compartimos la factura ${datos.numero} por ${datos.total}. ¡Gracias por tu compra!`;
}

export function mensajeReactivacion(datos: { negocio: string; cliente: string; dias: number }) {
  return `Hola ${datos.cliente}, te escribimos de ${datos.negocio}. Hace ${datos.dias} días que no nos visitas y quisimos saludarte. ¿Te ayudamos con un nuevo pedido?`;
}