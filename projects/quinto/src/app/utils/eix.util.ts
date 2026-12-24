/** Marques rodones (1, 2, 5 × 10ⁿ euros) de 0 fins a cobrir el màxim, en cèntims. */
export function marquesEix(maxim: number, objectiu = 4): number[] {
  if (maxim <= 0) return [0, 100];
  const brut = maxim / objectiu;
  const base = 10 ** Math.floor(Math.log10(brut));
  const pas = Math.max(1, ([1, 2, 5, 10].find((m) => m * base >= brut) ?? 10) * base);
  const marques: number[] = [];
  for (let v = 0; v < maxim + pas; v += pas) marques.push(Math.round(v));
  return marques;
}

/** Cada quantes partides es posa número a l'eix perquè no es trepitgin. */
export function salteigEtiquetes(partides: number, maxim = 30): number {
  return Math.max(1, Math.ceil(partides / maxim));
}
