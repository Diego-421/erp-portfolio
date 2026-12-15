// El primer color sigue al modo claro/oscuro; el último (gris) es para "Otros"
export const PALETA = ["var(--color-marca)", "#d9822b", "#3b82a6", "#8b6fb3", "#c75c5c", "#9aa39e"];

export const colorDe = (indice: number, nombre?: string) =>
  nombre === "Otros" ? PALETA[5] : PALETA[indice % 5];