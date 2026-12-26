import { Injectable, signal } from '@angular/core';
import { Centims, Idioma, ResultatPartida } from '../models/quinto.model';
import { formatDiners, formatPercentatge, localDe } from '../utils/diners.util';

const CA = {
  lema: 'comptador de partides',
  lloro: 'Fes parlar el lloro',
  bola: 'Fer caure la bola',
  estrella: 'Fer girar l’estrella',
  intro: 'Apunta el que es recull a cada partida i sabràs al moment què toca a cada part.',
  comencar: 'Començar un quinto',
  desats: 'Quintos desats',
  continuar: 'Continuar',
  eliminar: 'Eliminar',
  una_partida: '1 partida',
  n_partides: '{0} partides',
  error_desat: 'El navegador no deixa desar les dades. Descarrega els resultats abans de tancar.',
  sense_connexio: 'Sense connexió a internet.',
  sense_connexio_text: 'Pots continuar: les partides es guarden en aquest dispositiu. No tanquis ni recarreguis la pàgina fins que torni, perquè no es podria obrir.',

  nou_titol: 'Nou quinto',
  configurar_titol: 'Configuració',
  nom: 'Nom',
  nom_exemple: 'Divendres 25, sessió de tarda',
  preus: 'Preus del cartró',
  preus_ajuda: 'Tria tots els que fareu servir. Són els botons que sortiran a cada partida.',
  preu_altre: 'Un altre preu',
  afegir: 'Afegir',
  canvi: 'Canvi que tenen els cobradors',
  canvi_ajuda: 'Suma el de tots els cobradors. Es restarà a cada partida.',
  repartiment: 'Repartiment',
  repartiment_ajuda: 'Quin percentatge del que paga la gent es queda cada part.',
  part_entitat: 'Entitat',
  part_pot: 'Pot',
  part_premi: 'Premi',
  part_nom: 'Nom de la part {0}',
  part_pes: 'Percentatge de {0}',
  part_afegir: 'Afegir una part',
  part_treure: 'Treure {0}',
  suma_be: 'Suma 100 %',
  suma_falta: 'Suma {0} %, en falten {1}',
  suma_sobra: 'Suma {0} %, en sobren {1}',
  iniciar: 'Iniciar',
  desar: 'Desar els canvis',
  cancelar: 'Cancel·lar',
  tornar: 'Tots els quintos',
  nomes_noves: 'Els canvis valen per a les partides noves. Les que ja has calculat es queden igual.',
  err_nom: 'Posa-hi un nom per reconèixer-lo després.',
  err_preus: 'Tria almenys un preu.',
  err_preu: 'Escriu un preu entre 0,01 € i 1.000 €.',
  err_preu_repetit: 'Aquest preu ja hi és.',
  err_canvi: 'Escriu l’import del canvi. Si no n’hi ha, posa 0.',
  err_parts_nom: 'Cada part necessita un nom diferent.',
  err_parts_pes: 'Cada percentatge ha de ser un número entre 0 i 100, amb dos decimals com a màxim.',
  err_parts_suma: 'Els percentatges han de sumar exactament 100 %.',

  partida_n: 'Partida {0}',
  iniciar_partida: 'Iniciar partida {0}',
  buit: 'Encara no hi ha cap partida. Quan en calculis una, sortirà aquí.',
  quin_preu: 'A quin preu es juga?',
  total: 'Total recollit',
  total_ajuda: 'Tots els diners que tenen els cobradors: el que ha pagat la gent + {0} de canvi.',
  calcular: 'Calcular',
  err_preu_partida: 'Tria a quin preu es juga.',
  err_total: 'Escriu un import vàlid, per exemple 112,50.',
  err_total_menor: 'Hi ha menys diners que canvi ({0}). Torna a comptar.',
  err_total_igual: 'Només hi ha el canvi ({0}): encara no ha pagat ningú.',
  avis_multiple: '{0} no és múltiple de {1}. Potser hi ha un error en comptar.',
  pagat: 'Ha pagat la gent',
  resta: '{0} recollits − {1} de canvi',
  n_persones: '{0} persones a {1}',
  una_persona: '1 persona a {0}',
  corregir: 'Corregir',

  resultats: 'Resultats',
  taula: 'Totes les partides',
  col_partida: 'Partida',
  col_hora: 'Hora',
  col_preu: 'Preu',
  col_persones: 'Persones',
  col_total: 'Recollit',
  col_canvi: 'Canvi',
  col_pagat: 'Pagat',
  col_accions: 'Accions',
  total_acumulat: 'Total',
  modificar: 'Modificar',
  modificar_n: 'Modificar la partida {0}',
  eliminar_n: 'Eliminar la partida {0}',
  eliminar_text: 'Es van recollir {0} a {1}. Aquesta acció no es pot desfer.',
  eliminar_quinto: 'Eliminar «{0}»?',
  eliminar_quinto_text: 'S’esborraran les seves partides ({0}) d’aquest dispositiu. Aquesta acció no es pot desfer.',
  eliminar_partida: 'Eliminar la partida {0}?',

  descarregar: 'Descarregar',
  descarregar_xlsx: 'Taula (Excel)',
  descarregar_png: 'Taula i gràfica (imatge)',
  err_descarrega: 'No s’ha pogut crear el fitxer. Torna-ho a provar.',

  img_mitjana: 'Mitjana',
  img_mitjana_detall: 'persones per partida',
  img_mes_gent: 'Partida amb més gent',
  img_menys_gent: 'Partida amb menys gent',
  img_mes_recapta: 'Preu que més recapta',
  img_per_partida: '{0} per partida',
  img_gent_partida: 'Gent que ha jugat a cada partida',
  img_segons_preu: 'Segons el preu',
  img_gent_mitjana: 'Gent per partida (mitjana)',
  img_pagat_mitjana: 'Pagat per partida (mitjana)',
};

export type ClauText = keyof typeof CA;
type Diccionari = Readonly<Record<ClauText, string>>;

const ES: Diccionari = {
  lema: 'contador de partidas',
  lloro: 'Haz hablar al loro',
  bola: 'Hacer caer la bola',
  estrella: 'Hacer girar la estrella',
  intro: 'Apunta lo que se recoge en cada partida y sabrás al momento qué le toca a cada parte.',
  comencar: 'Empezar un quinto',
  desats: 'Quintos guardados',
  continuar: 'Continuar',
  eliminar: 'Eliminar',
  una_partida: '1 partida',
  n_partides: '{0} partidas',
  error_desat: 'El navegador no deja guardar los datos. Descarga los resultados antes de cerrar.',
  sense_connexio: 'Sin conexión a internet.',
  sense_connexio_text: 'Puedes continuar: las partidas se guardan en este dispositivo. No cierres ni recargues la página hasta que vuelva, porque no se podría abrir.',

  nou_titol: 'Nuevo quinto',
  configurar_titol: 'Configuración',
  nom: 'Nombre',
  nom_exemple: 'Viernes 25, sesión de tarde',
  preus: 'Precios del cartón',
  preus_ajuda: 'Elige todos los que vayáis a usar. Son los botones que saldrán en cada partida.',
  preu_altre: 'Otro precio',
  afegir: 'Añadir',
  canvi: 'Cambio que tienen los cobradores',
  canvi_ajuda: 'Suma el de todos los cobradores. Se restará en cada partida.',
  repartiment: 'Reparto',
  repartiment_ajuda: 'Qué porcentaje de lo que paga la gente se queda cada parte.',
  part_entitat: 'Entidad',
  part_pot: 'Bote',
  part_premi: 'Premio',
  part_nom: 'Nombre de la parte {0}',
  part_pes: 'Porcentaje de {0}',
  part_afegir: 'Añadir una parte',
  part_treure: 'Quitar {0}',
  suma_be: 'Suma 100 %',
  suma_falta: 'Suma {0} %, faltan {1}',
  suma_sobra: 'Suma {0} %, sobran {1}',
  iniciar: 'Iniciar',
  desar: 'Guardar los cambios',
  cancelar: 'Cancelar',
  tornar: 'Todos los quintos',
  nomes_noves: 'Los cambios valen para las partidas nuevas. Las que ya has calculado se quedan igual.',
  err_nom: 'Ponle un nombre para reconocerlo después.',
  err_preus: 'Elige al menos un precio.',
  err_preu: 'Escribe un precio entre 0,01 € y 1.000 €.',
  err_preu_repetit: 'Este precio ya está.',
  err_canvi: 'Escribe el importe del cambio. Si no hay, pon 0.',
  err_parts_nom: 'Cada parte necesita un nombre distinto.',
  err_parts_pes: 'Cada porcentaje debe ser un número entre 0 y 100, con dos decimales como máximo.',
  err_parts_suma: 'Los porcentajes deben sumar exactamente 100 %.',

  partida_n: 'Partida {0}',
  iniciar_partida: 'Iniciar partida {0}',
  buit: 'Todavía no hay ninguna partida. Cuando calcules una, saldrá aquí.',
  quin_preu: '¿A qué precio se juega?',
  total: 'Total recogido',
  total_ajuda: 'Todo el dinero que tienen los cobradores: lo que ha pagado la gente + {0} de cambio.',
  calcular: 'Calcular',
  err_preu_partida: 'Elige a qué precio se juega.',
  err_total: 'Escribe un importe válido, por ejemplo 112,50.',
  err_total_menor: 'Hay menos dinero que cambio ({0}). Vuelve a contar.',
  err_total_igual: 'Solo está el cambio ({0}): todavía no ha pagado nadie.',
  avis_multiple: '{0} no es múltiplo de {1}. Quizá haya un error al contar.',
  pagat: 'Ha pagado la gente',
  resta: '{0} recogidos − {1} de cambio',
  n_persones: '{0} personas a {1}',
  una_persona: '1 persona a {0}',
  corregir: 'Corregir',

  resultats: 'Resultados',
  taula: 'Todas las partidas',
  col_partida: 'Partida',
  col_hora: 'Hora',
  col_preu: 'Precio',
  col_persones: 'Personas',
  col_total: 'Recogido',
  col_canvi: 'Cambio',
  col_pagat: 'Pagado',
  col_accions: 'Acciones',
  total_acumulat: 'Total',
  modificar: 'Modificar',
  modificar_n: 'Modificar la partida {0}',
  eliminar_n: 'Eliminar la partida {0}',
  eliminar_text: 'Se recogieron {0} a {1}. Esta acción no se puede deshacer.',
  eliminar_quinto: '¿Eliminar «{0}»?',
  eliminar_quinto_text: 'Se borrarán sus partidas ({0}) de este dispositivo. Esta acción no se puede deshacer.',
  eliminar_partida: '¿Eliminar la partida {0}?',

  descarregar: 'Descargar',
  descarregar_xlsx: 'Tabla (Excel)',
  descarregar_png: 'Tabla y gráfica (imagen)',
  err_descarrega: 'No se ha podido crear el archivo. Vuelve a probarlo.',

  img_mitjana: 'Media',
  img_mitjana_detall: 'personas por partida',
  img_mes_gent: 'Partida con más gente',
  img_menys_gent: 'Partida con menos gente',
  img_mes_recapta: 'Precio que más recauda',
  img_per_partida: '{0} por partida',
  img_gent_partida: 'Gente que ha jugado en cada partida',
  img_segons_preu: 'Según el precio',
  img_gent_mitjana: 'Gente por partida (media)',
  img_pagat_mitjana: 'Pagado por partida (media)',
};

const EN: Diccionari = {
  lema: 'game counter',
  lloro: 'Make the parrot talk',
  bola: 'Drop the bauble',
  estrella: 'Spin the star',
  intro: 'Enter what was collected in each game and see straight away what each share gets.',
  comencar: 'Start a quinto',
  desats: 'Saved quintos',
  continuar: 'Continue',
  eliminar: 'Delete',
  una_partida: '1 game',
  n_partides: '{0} games',
  error_desat: 'The browser won’t save your data. Download the results before you close.',
  sense_connexio: 'No internet connection.',
  sense_connexio_text: 'You can carry on: games are saved on this device. Don’t close or reload the page until it’s back, because it wouldn’t open.',

  nou_titol: 'New quinto',
  configurar_titol: 'Settings',
  nom: 'Name',
  nom_exemple: 'Friday 25, evening session',
  preus: 'Card prices',
  preus_ajuda: 'Pick every price you will use. They become the buttons in each game.',
  preu_altre: 'Another price',
  afegir: 'Add',
  canvi: 'Change held by the collectors',
  canvi_ajuda: 'Add up all the collectors’ change. It is subtracted in every game.',
  repartiment: 'Split',
  repartiment_ajuda: 'What percentage of the money paid goes to each share.',
  part_entitat: 'Organisation',
  part_pot: 'Pot',
  part_premi: 'Prize',
  part_nom: 'Name of share {0}',
  part_pes: 'Percentage for {0}',
  part_afegir: 'Add a share',
  part_treure: 'Remove {0}',
  suma_be: 'Adds up to 100%',
  suma_falta: 'Adds up to {0}%, {1} missing',
  suma_sobra: 'Adds up to {0}%, {1} too many',
  iniciar: 'Start',
  desar: 'Save changes',
  cancelar: 'Cancel',
  tornar: 'All quintos',
  nomes_noves: 'Changes apply to new games. Games already calculated stay the same.',
  err_nom: 'Give it a name so you can recognise it later.',
  err_preus: 'Pick at least one price.',
  err_preu: 'Enter a price between €0.01 and €1,000.',
  err_preu_repetit: 'That price is already there.',
  err_canvi: 'Enter the amount of change. If there is none, enter 0.',
  err_parts_nom: 'Each share needs a different name.',
  err_parts_pes: 'Each percentage must be a number from 0 to 100, with two decimals at most.',
  err_parts_suma: 'The percentages must add up to exactly 100%.',

  partida_n: 'Game {0}',
  iniciar_partida: 'Start game {0}',
  buit: 'No games yet. Once you calculate one, it will show up here.',
  quin_preu: 'What is the price per card?',
  total: 'Total collected',
  total_ajuda: 'All the money the collectors hold: what people paid + {0} in change.',
  calcular: 'Calculate',
  err_preu_partida: 'Pick the price per card.',
  err_total: 'Enter a valid amount, for example 112.50.',
  err_total_menor: 'There is less money than change ({0}). Count it again.',
  err_total_igual: 'There is only the change ({0}): nobody has paid yet.',
  avis_multiple: '{0} is not a multiple of {1}. There may be a counting mistake.',
  pagat: 'Paid by players',
  resta: '{0} collected − {1} in change',
  n_persones: '{0} people at {1}',
  una_persona: '1 person at {0}',
  corregir: 'Correct',

  resultats: 'Results',
  taula: 'All games',
  col_partida: 'Game',
  col_hora: 'Time',
  col_preu: 'Price',
  col_persones: 'People',
  col_total: 'Collected',
  col_canvi: 'Change',
  col_pagat: 'Paid',
  col_accions: 'Actions',
  total_acumulat: 'Total',
  modificar: 'Edit',
  modificar_n: 'Edit game {0}',
  eliminar_n: 'Delete game {0}',
  eliminar_text: '{0} was collected at {1} per card. This can’t be undone.',
  eliminar_quinto: 'Delete “{0}”?',
  eliminar_quinto_text: 'Its games ({0}) will be erased from this device. This can’t be undone.',
  eliminar_partida: 'Delete game {0}?',

  descarregar: 'Download',
  descarregar_xlsx: 'Table (Excel)',
  descarregar_png: 'Table and chart (image)',
  err_descarrega: 'The file couldn’t be created. Try again.',

  img_mitjana: 'Average',
  img_mitjana_detall: 'people per game',
  img_mes_gent: 'Busiest game',
  img_menys_gent: 'Quietest game',
  img_mes_recapta: 'Price that raises most',
  img_per_partida: '{0} per game',
  img_gent_partida: 'People who played each game',
  img_segons_preu: 'By price',
  img_gent_mitjana: 'People per game (average)',
  img_pagat_mitjana: 'Paid per game (average)',
};

function esIdiomaValid(valor: unknown): valor is Idioma {
  return valor === 'ca' || valor === 'es' || valor === 'en';
}

/**
 * Traduccions i formats de Quinto. L'idioma el controla el selector de la barra
 * de tasques del Shell (postMessage) — no hi ha cap selector propi dins de
 * l'app. El default 'ca' només s'aplica si l'app s'obre sola.
 */
@Injectable({ providedIn: 'root' })
export class TraduccioService {
  readonly idioma = signal<Idioma>('ca');
  private readonly dict: Readonly<Record<Idioma, Diccionari>> = { ca: CA, es: ES, en: EN };

  constructor() {
    window.addEventListener('message', (ev: MessageEvent) => {
      // Només el Shell (la finestra que incrusta l'app) pot canviar l'idioma.
      if (ev.source !== window.parent || window.parent === window) return;
      const dades = ev.data as { origen?: unknown; tipus?: unknown; valor?: unknown } | null;
      if (dades?.origen === 'os-shell' && dades.tipus === 'idioma' && esIdiomaValid(dades.valor)) {
        this.establirIdioma(dades.valor);
      }
    });
  }

  establirIdioma(idioma: Idioma): void {
    this.idioma.set(idioma);
    document.documentElement.lang = idioma;
  }

  /** Text de la interfície. Els `{0}`, `{1}`… se substitueixen pels arguments. */
  t(clau: ClauText, ...args: readonly (string | number)[]): string {
    return this.dict[this.idioma()][clau].replace(/\{(\d)\}/g, (marca, i: string) => String(args[Number(i)] ?? marca));
  }

  diners(centims: Centims): string {
    return formatDiners(centims, this.idioma());
  }

  percentatge(pes: number): string {
    return `${formatPercentatge(pes, this.idioma())}${this.idioma() === 'en' ? '%' : ' %'}`;
  }

  /** Persones que han jugat; amb «≈» si el que s'ha pagat no quadra amb el preu. */
  persones(resultat: ResultatPartida): string {
    return `${resultat.quadra ? '' : '≈ '}${resultat.persones}`;
  }

  partides(quantes: number): string {
    return quantes === 1 ? this.t('una_partida') : this.t('n_partides', quantes);
  }

  data(ms: number): string {
    return new Intl.DateTimeFormat(localDe(this.idioma()), { day: 'numeric', month: 'long', year: 'numeric' }).format(ms);
  }

  hora(ms: number): string {
    return new Intl.DateTimeFormat(localDe(this.idioma()), { hour: '2-digit', minute: '2-digit' }).format(ms);
  }
}
