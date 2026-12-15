type Fila = { etiqueta: string; valor: number };

/** Barras horizontales hechas con HTML/CSS: sin JavaScript en el navegador. */
export default function BarrasLista({
  filas,
  unidad,
  color = "bg-marca",
  vacio,
  numerar = false,
}: {
  filas: Fila[];
  unidad: string;
  color?: string;
  vacio: string;
  /** Muestra un número de posición (1, 2, 3…) junto a cada fila */
  numerar?: boolean;
}) {
  if (filas.length === 0) return <p className="py-6 text-sm text-suave">{vacio}</p>;
  const maximo = Math.max(...filas.map((f) => f.valor), 1);

  return (
    <ul className="space-y-4">
      {filas.map((f, i) => (
        <li key={f.etiqueta} className="flex items-center gap-3">
          {numerar && (
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-marca/10 text-xs font-semibold text-marca">
              {i + 1}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium">{f.etiqueta}</span>
              <span className="shrink-0 tabular-nums text-suave">
                <strong className="text-tinta">{f.valor}</strong> {unidad}
              </span>
            </div>
            <div className="h-2 rounded-full bg-papel">
              <div
                className={`h-2 rounded-full ${color}`}
                style={{ width: `${Math.max((f.valor / maximo) * 100, 4)}%` }}
              />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}