import { Centims } from '../models/quinto.model';
import { FilaResum } from './repartiment.util';

/** Mitjanes per partida de totes les que s'han jugat al mateix preu. */
export interface ResumPreu {
  readonly preu: Centims;
  readonly partides: number;
  readonly persones: number;
  readonly pagat: Centims;
}

export interface ResumPublic {
  /** Persones de mitjana a cada partida. */
  readonly mitjana: number;
  readonly mesGent: FilaResum;
  readonly menysGent: FilaResum;
  /** Un element per preu jugat, del més barat al més car. */
  readonly preus: readonly ResumPreu[];
  /** Preu amb la mitjana recaptada més alta; `null` si només n'hi ha un o hi ha empat. */
  readonly mesRecapta: ResumPreu | null;
}

function mitjana(valors: readonly number[]): number {
  return Math.round(valors.reduce((a, b) => a + b, 0) / valors.length);
}

/**
 * Quanta gent ha jugat i com hi influeix el preu. Es treballa amb mitjanes i mai
 * amb la suma de persones: a cada partida hi torna a jugar la mateixa gent.
 */
export function resumirPublic(files: readonly FilaResum[]): ResumPublic | null {
  if (files.length === 0) return null;
  const perPreu = new Map<Centims, FilaResum[]>();
  for (const f of files) perPreu.set(f.partida.preu, [...(perPreu.get(f.partida.preu) ?? []), f]);
  const preus = [...perPreu]
    .sort(([a], [b]) => a - b)
    .map<ResumPreu>(([preu, grup]) => ({
      preu,
      partides: grup.length,
      persones: mitjana(grup.map((f) => f.resultat.persones)),
      pagat: mitjana(grup.map((f) => f.resultat.pagat)),
    }));
  const [primer, segon] = [...preus].sort((a, b) => b.pagat - a.pagat);
  return {
    mitjana: mitjana(files.map((f) => f.resultat.persones)),
    mesGent: files.reduce((a, b) => (b.resultat.persones > a.resultat.persones ? b : a)),
    menysGent: files.reduce((a, b) => (b.resultat.persones < a.resultat.persones ? b : a)),
    preus,
    mesRecapta: segon && primer.pagat > segon.pagat ? primer : null,
  };
}

/** Reparteix les barres en línies d'amplada semblant, sense passar de `maxim` per línia. */
export function barresPerLinia(partides: number, maxim = 18): number {
  return Math.ceil(partides / Math.ceil(partides / maxim));
}
