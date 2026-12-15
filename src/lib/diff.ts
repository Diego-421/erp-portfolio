/** Describe qué campos cambiaron: "precio: 32000 → 35000; stock: 120 → 100". */
export function describirCambios(
  antes: Record<string, string | number>,
  despues: Record<string, string | number>
) {
  const cambios = Object.keys(despues)
    .filter((campo) => antes[campo] !== despues[campo])
    .map((campo) => `${campo}: ${antes[campo]} → ${despues[campo]}`);

  return cambios.length > 0 ? cambios.join("; ") : "sin cambios";
}