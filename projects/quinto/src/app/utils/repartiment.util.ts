import { Centims, Part, Partida, Quinto, ResultatPartida } from '../models/quinto.model';

/** 100 % en centèsimes. */
export const PES_TOTAL = 10_000;

/**
 * Reparteix un import segons els pesos (que sumen `PES_TOTAL`) sense perdre cap
 * cèntim: cada part rep el seu import truncat i els cèntims sobrants van a les
 * parts amb la fracció més gran (en cas d'empat, a la de més percentatge).
 */
export function repartir(quantitat: Centims, pesos: readonly number[]): Centims[] {
  const imports = pesos.map((pes) => Math.floor((quantitat * pes) / PES_TOTAL));
  let sobrants = quantitat - imports.reduce((a, b) => a + b, 0);
  const ordre = pesos
    .map((pes, i) => ({ i, pes, fraccio: (quantitat * pes) % PES_TOTAL }))
    .sort((a, b) => b.fraccio - a.fraccio || b.pes - a.pes || a.i - b.i);
  for (const { i } of ordre) {
    if (sobrants <= 0) break;
    imports[i]++;
    sobrants--;
  }
  return imports;
}

/** Resta el canvi del total recollit i reparteix el que ha pagat la gent. */
export function calcular(partida: Pick<Partida, 'preu' | 'total' | 'canvi' | 'parts'>): ResultatPartida {
  const pagat = partida.total - partida.canvi;
  const imports = repartir(pagat, partida.parts.map((p) => p.pes));
  return {
    pagat,
    imports: partida.parts.map((part, i) => ({ part, import: imports[i] })),
    persones: Math.round(pagat / partida.preu),
    quadra: pagat % partida.preu === 0,
  };
}

export type ErrorTotal = 'err_total' | 'err_total_menor' | 'err_total_igual';

/** Comprova que el total recollit tingui sentit respecte del canvi. */
export function errorTotal(total: Centims | null, canvi: Centims): ErrorTotal | null {
  if (total === null) return 'err_total';
  if (total < canvi) return 'err_total_menor';
  return total === canvi ? 'err_total_igual' : null;
}

export interface FilaResum {
  readonly numero: number;
  readonly partida: Partida;
  readonly resultat: ResultatPartida;
  /** Import de cada columna de `Resum.parts`; `null` si aquella part no existia. */
  readonly imports: readonly (Centims | null)[];
}

export interface Resum {
  /** Totes les parts que han existit, amb el nom actual. */
  readonly parts: readonly Part[];
  /** Partides en ordre cronològic. */
  readonly files: readonly FilaResum[];
  readonly pagat: Centims;
  readonly totals: readonly Centims[];
}

/** Dades de la taula, la gràfica i les descàrregues: una sola font per a tot. */
export function resumir(quinto: Quinto): Resum {
  const parts = new Map<string, Part>(quinto.parts.map((p) => [p.id, p]));
  for (const partida of quinto.partides) {
    for (const part of partida.parts) if (!parts.has(part.id)) parts.set(part.id, part);
  }
  const columnes = [...parts.values()];
  const files = quinto.partides.map<FilaResum>((partida, i) => {
    const resultat = calcular(partida);
    return {
      numero: i + 1,
      partida,
      resultat,
      imports: columnes.map((c) => resultat.imports.find((x) => x.part.id === c.id)?.import ?? null),
    };
  });
  return {
    parts: columnes,
    files,
    pagat: files.reduce((suma, f) => suma + f.resultat.pagat, 0),
    totals: columnes.map((_, i) => files.reduce((suma, f) => suma + (f.imports[i] ?? 0), 0)),
  };
}
