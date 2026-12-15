export type TrazoSparkline = {
  linea: string;
  area: string;
  ultimo: { x: number; y: number } | null;
};

const r = (n: number) => Number(n.toFixed(1));

/**
 * Convierte una serie de números en el trazo de un mini-gráfico (SVG).
 * Devuelve la línea suave, el área bajo ella y la posición del último punto.
 */
export function construirTrazo(valores: number[], ancho = 120, alto = 36, margen = 3): TrazoSparkline {
  if (valores.length === 0) return { linea: "", area: "", ultimo: null };

  const max = Math.max(...valores);
  const min = Math.min(...valores);
  const rango = max - min || 1;
  const paso = valores.length > 1 ? (ancho - margen * 2) / (valores.length - 1) : 0;

  const puntos = valores.map((v, i) => ({
    x: valores.length > 1 ? margen + i * paso : ancho / 2,
    // una serie constante se dibuja en el centro; el valor más alto queda arriba
    y: max === min ? alto / 2 : alto - margen - ((v - min) / rango) * (alto - margen * 2),
  }));

  const dentro = (y: number) => Math.min(Math.max(y, margen), alto - margen);

  // Curva suave que pasa por todos los puntos (Catmull-Rom convertida a Bézier)
  let linea = `M${r(puntos[0].x)} ${r(puntos[0].y)}`;
  for (let i = 0; i < puntos.length - 1; i++) {
    const p0 = puntos[i - 1] ?? puntos[i];
    const p1 = puntos[i];
    const p2 = puntos[i + 1];
    const p3 = puntos[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = dentro(p1.y + (p2.y - p0.y) / 6);
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = dentro(p2.y - (p3.y - p1.y) / 6);
    linea += ` C${r(c1x)} ${r(c1y)} ${r(c2x)} ${r(c2y)} ${r(p2.x)} ${r(p2.y)}`;
  }

  const ultimo = puntos[puntos.length - 1];
  const area = `${linea} L${r(ultimo.x)} ${alto} L${r(puntos[0].x)} ${alto} Z`;

  return { linea, area, ultimo: { x: r(ultimo.x), y: r(ultimo.y) } };
}