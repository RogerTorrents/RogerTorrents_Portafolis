export type Idioma = 'ca' | 'es' | 'en';

/** Diners en cèntims enters: els decimals de coma flotant fan perdre cèntims en sumar. */
export type Centims = number;

/** Una de les parts entre les quals es reparteix el que ha pagat la gent. */
export interface Part {
  readonly id: string;
  readonly nom: string;
  /** Percentatge en centèsimes: 20 % = 2000, 12,5 % = 1250. */
  readonly pes: number;
  /** Índex del color (`--part-N`); va lligat a la part, no a la posició. */
  readonly color: number;
}

/**
 * Una partida calculada. Guarda el canvi i el repartiment que hi havia en aquell
 * moment: si després es canvia la configuració, els resultats antics no es mouen.
 */
export interface Partida {
  readonly id: string;
  readonly creada: number;
  readonly preu: Centims;
  /** Tot el que tenen els cobradors: el que ha pagat la gent + el canvi. */
  readonly total: Centims;
  readonly canvi: Centims;
  readonly parts: readonly Part[];
}

/** Partida iniciada però encara no calculada (es desa per si es tanca l'app). */
export interface Esborrany {
  readonly preu: Centims | null;
  /** El text tal com s'ha escrit. */
  readonly total: string;
}

/** El que es tria en crear un quinto. */
export interface ConfigQuinto {
  readonly nom: string;
  readonly preus: readonly Centims[];
  readonly canvi: Centims;
  readonly parts: readonly Part[];
}

export interface Quinto extends ConfigQuinto {
  readonly id: string;
  readonly creat: number;
  readonly partides: readonly Partida[];
  readonly esborrany: Esborrany | null;
}

export interface ImportPart {
  readonly part: Part;
  readonly import: Centims;
}

export interface ResultatPartida {
  /** El que ha pagat la gent: total − canvi. */
  readonly pagat: Centims;
  readonly imports: readonly ImportPart[];
  /** Persones que han jugat: el que s'ha pagat entre el preu, arrodonit. */
  readonly persones: number;
  /** `false` si el que s'ha pagat no és múltiple del preu (`persones` és aproximat). */
  readonly quadra: boolean;
}
