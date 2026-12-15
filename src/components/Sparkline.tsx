import { construirTrazo } from "@/lib/sparkline";

/** Mini-gráfico de tendencia hecho con SVG puro: no necesita JavaScript en el navegador. */
export default function Sparkline({
  valores,
  id,
  etiqueta,
}: {
  valores: number[];
  id: string;
  etiqueta: string;
}) {
  const { linea, area, ultimo } = construirTrazo(valores);
  if (!linea) return null;

  return (
    <svg viewBox="0 0 120 36" role="img" aria-label={etiqueta} className="h-9 w-28 shrink-0 text-marca">
      <defs>
        <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#sp-${id})`} />
      <path d={linea} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {ultimo && <circle cx={ultimo.x} cy={ultimo.y} r="3" fill="currentColor" />}
    </svg>
  );
}