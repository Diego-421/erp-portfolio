// Excel con configuración regional en español usa ";" como separador.
// Si lo vas a abrir en un Excel en inglés o en Google Sheets, cámbialo por ",".
const SEPARADOR = ";";

export function celda(valor: string | number) {
  let texto = String(valor);

  // Evita "inyección de fórmulas": si un nombre empieza con = + - @ Excel lo ejecutaría
  if (typeof valor === "string" && /^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;

  return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

export function aCSV(filas: (string | number)[][]) {
  // \uFEFF (BOM) hace que Excel lea bien las tildes y la ñ
  return "\uFEFF" + filas.map((f) => f.map(celda).join(SEPARADOR)).join("\r\n");
}