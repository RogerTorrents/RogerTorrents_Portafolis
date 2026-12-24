import { Centims, Idioma } from '../models/quinto.model';

const LOCALS: Readonly<Record<Idioma, string>> = { ca: 'ca-ES', es: 'es-ES', en: 'en-GB' };

/** Import màxim acceptat (1.000.000 €): atura errors de teclat evidents. */
const MAXIM: Centims = 100_000_000;

export function localDe(idioma: Idioma): string {
  return LOCALS[idioma];
}

/** Imports en euros segons l'idioma: `1.234,50 €`. */
export function formatDiners(centims: Centims, idioma: Idioma): string {
  return new Intl.NumberFormat(LOCALS[idioma], { style: 'currency', currency: 'EUR', useGrouping: true }).format(centims / 100);
}

/** Import per omplir un camp de text (sense símbol ni separador de milers). */
export function textDiners(centims: Centims, idioma: Idioma): string {
  const text = centims % 100 === 0 ? String(centims / 100) : (centims / 100).toFixed(2);
  return idioma === 'en' ? text : text.replace('.', ',');
}

/**
 * Llegeix un import escrit a mà i el retorna en cèntims, o `null` si no s'entén.
 * Accepta coma o punt decimal i separadors de milers: `62`, `62,5`, `62.50`,
 * `1.234,50`, `1,234.50`, `1.234` (mil dos-cents trenta-quatre).
 * `1,234` es rebutja: no es pot saber si la coma és decimal o de milers.
 */
export function llegirDiners(text: string): Centims | null {
  const net = text.replace(/[\s€]/g, '');
  const senzill = /^(\d+)(?:[.,](\d{0,2}))?$/.exec(net);
  const milers = /^([1-9]\d{0,2}(?:\.\d{3})+)(?:,(\d{1,2}))?$/.exec(net) ?? /^([1-9]\d{0,2}(?:,\d{3})+)\.(\d{1,2})$/.exec(net);
  const parts = senzill ?? milers;
  if (!parts) return null;
  const centims = Number(parts[1].replace(/[.,]/g, '')) * 100 + Number((parts[2] ?? '').padEnd(2, '0'));
  return centims <= MAXIM ? centims : null;
}

/** Llegeix un percentatge (0–100, fins a 2 decimals) i el retorna en centèsimes. */
export function llegirPercentatge(text: string): number | null {
  const parts = /^(\d{1,3})(?:[.,](\d{1,2}))?$/.exec(text.replace(/[\s%]/g, ''));
  if (!parts) return null;
  const pes = Number(parts[1]) * 100 + Number((parts[2] ?? '').padEnd(2, '0'));
  return pes <= 10_000 ? pes : null;
}

/** Percentatge sense el símbol: 2000 → `20`, 1250 → `12,5`. */
export function formatPercentatge(pes: number, idioma: Idioma): string {
  const text = String(pes / 100);
  return idioma === 'en' ? text : text.replace('.', ',');
}
