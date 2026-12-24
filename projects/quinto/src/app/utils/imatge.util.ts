import { Quinto } from '../models/quinto.model';
import type { TraduccioService } from '../services/traduccio.service';
import { barresPerLinia, resumirPublic } from './public.util';
import { FilaResum, Resum } from './repartiment.util';

const GROC = '#efd66f';
const VERMELL = '#ae2823';
const TINTA = '#1a1c12';
const SUAU = '#56543f';
const PAPER = '#fffdf4';
const LINIA = '#e6dcb4';
const GROC_CLAR = '#faf0c4';
/** Del preu més barat (clar) al més car (fosc), en RGB. */
const RAMPA_PREUS = [[217, 122, 108], [174, 40, 35], [74, 12, 11]] as const;

const MARGE = 70;
const ALT_FILA = 54;
const ALT_CAP = 76;
const ALT_TOTAL = 84;
const ALT_DADES = 150;
const ALT_PREU = 56;
const SEPARACIO = 30;
const COS = '"Instrument Sans", "Segoe UI", sans-serif';
const MA = '"Caveat Brush", cursive';

function carregarImatge(src: string): Promise<HTMLImageElement> {
  return new Promise((resol, rebutja) => {
    const img = new Image();
    img.onload = () => resol(img);
    img.onerror = () => rebutja(new Error(`No s'ha pogut carregar ${src}`));
    img.src = src;
  });
}

/** Escurça un text amb «…» fins que càpiga a l'amplada donada. */
function encabir(ctx: CanvasRenderingContext2D, text: string, amplada: number): string {
  if (ctx.measureText(text).width <= amplada) return text;
  let curt = text;
  while (curt.length > 1 && ctx.measureText(`${curt}…`).width > amplada) curt = curt.slice(0, -1);
  return `${curt.trimEnd()}…`;
}

/** Color del preu `i` de `quants`, interpolat dins de la rampa. */
function colorPreu(i: number, quants: number): string {
  const t = quants > 1 ? (i / (quants - 1)) * 2 : 1;
  const tram = Math.min(1, Math.floor(t));
  const [a, b] = [RAMPA_PREUS[tram], RAMPA_PREUS[tram + 1]];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * (t - tram))).join(', ')})`;
}

/** Pòster PNG amb la gent que ha jugat, l'efecte del preu i la taula, pensat per compartir. */
export async function dibuixarImatge(quinto: Quinto, resum: Resum, ts: TraduccioService): Promise<Blob> {
  const gent = resumirPublic(resum.files);
  if (!gent) throw new Error('No hi ha cap partida per dibuixar');
  const [retol, lloro] = await Promise.all([
    carregarImatge('cartell/quinto.svg'),
    carregarImatge('lloro/obert.webp'),
    document.fonts.load(`600 20px ${COS}`),
    document.fonts.load(`700 20px ${COS}`),
    document.fonts.load(`400 20px ${COS}`),
    document.fonts.load(`400 20px ${MA}`),
  ]);

  const columnes = 6 + resum.parts.length;
  const ample = Math.max(1400, MARGE * 2 + 60 + columnes * 135);
  const altCap = 330;
  const perLinia = barresPerLinia(resum.files.length);
  const linies = Math.ceil(resum.files.length / perLinia);
  const altLinia = linies === 1 ? 400 : 270;
  const altGrafica = 80 + linies * altLinia + 15;
  // Amb un sol preu no hi ha res a comparar.
  const altPreus = gent.preus.length > 1 ? 130 + gent.preus.length * ALT_PREU + 20 : 0;
  const altTaula = ALT_CAP + resum.files.length * ALT_FILA + ALT_TOTAL;
  const yTaula = altCap + ALT_DADES + SEPARACIO;
  const yGrafica = yTaula + altTaula + SEPARACIO;
  const yPreus = yGrafica + altGrafica + SEPARACIO;
  const alt = (altPreus ? yPreus + altPreus : yGrafica + altGrafica) + MARGE;

  const canvas = document.createElement('canvas');
  // Un canvas massa alt falla a iOS (màx. ~16 MP): amb moltes partides es redueix l'escala.
  const escala = Math.min(1.5, Math.sqrt(16_000_000 / (ample * alt)), 16_000 / alt);
  canvas.width = Math.floor(ample * escala);
  canvas.height = Math.floor(alt * escala);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');
  ctx.scale(escala, escala);
  ctx.textBaseline = 'alphabetic';

  const text = (t: string, x: number, y: number, font: string, color: string = TINTA, alinea: CanvasTextAlign = 'left', maxim?: number): void => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = alinea;
    ctx.fillText(t, x, y, maxim);
  };
  const full = (y: number, h: number): void => {
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.roundRect(MARGE, y, ample - MARGE * 2, h, 18);
    ctx.fill();
  };

  // ── Capçalera ──
  ctx.fillStyle = GROC;
  ctx.fillRect(0, 0, ample, alt);
  ctx.drawImage(retol, MARGE, 50, 470, 470 * (940 / 3400));
  ctx.drawImage(lloro, ample - MARGE - 210, 45, 210, 210 * (708 / 560));
  ctx.font = `400 52px ${MA}`;
  text(encabir(ctx, quinto.nom, ample - MARGE * 2 - 260), MARGE, 238, `400 52px ${MA}`, VERMELL);
  text(`${ts.data(quinto.creat)} · ${ts.partides(resum.files.length)}`, MARGE, 280, `600 25px ${COS}`);

  const barra = (x: number, y: number, w: number, h: number, radis: number[], color: string): void => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radis);
    ctx.fill();
  };
  const colors = new Map(gent.preus.map((p, i) => [p.preu, colorPreu(i, gent.preus.length)]));
  const color = (preu: number): string => colors.get(preu) ?? VERMELL;

  // ── Dades destacades ──
  full(altCap, ALT_DADES);
  const partidaI = (f: FilaResum): string => `${ts.t('partida_n', f.numero)} · ${ts.diners(f.partida.preu)}`;
  const dades: [string, string, string][] = [[ts.t('img_mitjana'), String(gent.mitjana), ts.t('img_mitjana_detall')]];
  if (resum.files.length > 1) {
    dades.push(
      [ts.t('img_mes_gent'), ts.persones(gent.mesGent.resultat), partidaI(gent.mesGent)],
      [ts.t('img_menys_gent'), ts.persones(gent.menysGent.resultat), partidaI(gent.menysGent)],
    );
  }
  if (gent.mesRecapta) {
    dades.push([ts.t('img_mes_recapta'), ts.diners(gent.mesRecapta.preu), ts.t('img_per_partida', ts.diners(gent.mesRecapta.pagat))]);
  }
  const ampleDada = (ample - MARGE * 2 - 30) / dades.length;
  dades.forEach(([titol, valor, detall], i) => {
    const x = MARGE + 30 + i * ampleDada;
    ctx.font = `600 20px ${COS}`;
    text(encabir(ctx, titol, ampleDada - 24), x, altCap + 40, ctx.font);
    text(valor, x, altCap + 94, `700 48px ${COS}`, VERMELL);
    ctx.font = `400 19px ${COS}`;
    text(encabir(ctx, detall, ampleDada - 24), x, altCap + 126, ctx.font, SUAU);
  });

  // ── Taula: capçalera vermella, files alternes i total destacat ──
  const ampleTaula = ample - MARGE * 2;
  const inici = MARGE + 30;
  const ampleCol = (ampleTaula - 60) / columnes;
  /** Vora dreta de la columna `i` (tots els valors van alineats a la dreta). */
  const dreta = (i: number): number => inici + ampleCol * (i + 1);
  const cella = (t: string, i: number, y: number, font: string, color: string = TINTA): void => {
    ctx.font = font;
    text(encabir(ctx, t, ampleCol - 16), dreta(i), y, font, color, 'right');
  };

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(MARGE, yTaula, ampleTaula, altTaula, 18);
  ctx.clip();
  ctx.fillStyle = PAPER;
  ctx.fillRect(MARGE, yTaula, ampleTaula, altTaula);
  ctx.fillStyle = VERMELL;
  ctx.fillRect(MARGE, yTaula, ampleTaula, ALT_CAP);

  const titols = [ts.t('col_preu'), ts.t('col_persones'), ts.t('col_total'), ts.t('col_canvi'), ts.t('col_pagat'), ...resum.parts.map((p) => p.nom)];
  text(ts.t('col_partida'), inici, yTaula + 47, `700 21px ${COS}`, PAPER);
  titols.forEach((t, i) => cella(t, i + 1, yTaula + 47, `700 21px ${COS}`, PAPER));

  resum.files.forEach((f, n) => {
    const y = yTaula + ALT_CAP + n * ALT_FILA;
    const base = y + 35;
    if (n % 2 === 1) {
      ctx.fillStyle = GROC_CLAR;
      ctx.fillRect(MARGE, y, ampleTaula, ALT_FILA);
    }
    text(String(f.numero), inici, base + 3, `400 34px ${MA}`, VERMELL);
    cella(ts.diners(f.partida.preu), 1, base, `400 21px ${COS}`);
    cella(ts.persones(f.resultat), 2, base, `700 21px ${COS}`);
    cella(ts.diners(f.partida.total), 3, base, `400 21px ${COS}`);
    cella(ts.diners(f.partida.canvi), 4, base, `400 21px ${COS}`, SUAU);
    cella(ts.diners(f.resultat.pagat), 5, base, `700 21px ${COS}`);
    f.imports.forEach((v, i) => cella(v === null ? '–' : ts.diners(v), 6 + i, base, `600 21px ${COS}`));
  });

  const yTotal = yTaula + ALT_CAP + resum.files.length * ALT_FILA;
  ctx.fillStyle = TINTA;
  ctx.fillRect(MARGE, yTotal, ampleTaula, ALT_TOTAL);
  text(ts.t('total_acumulat'), inici, yTotal + 48, `400 38px ${MA}`, GROC);
  [resum.pagat, ...resum.totals].forEach((v, i) => cella(ts.diners(v), 5 + i, yTotal + 46, `700 23px ${COS}`, PAPER));
  ctx.restore();

  // ── Gent a cada partida: una barra per partida, amb el color del seu preu ──
  full(yGrafica, altGrafica);
  text(ts.t('img_gent_partida'), MARGE + 30, yGrafica + 54, `400 38px ${MA}`, VERMELL);
  const x0 = MARGE + 125;
  const x1 = ample - MARGE - 30;
  const pas = (x1 - x0) / perLinia;
  const ampleBarra = Math.min(70, pas * 0.72);
  const maxPersones = Math.max(1, gent.mesGent.resultat.persones);
  const altBarres = altLinia - 110;
  for (let linia = 0; linia < linies; linia++) {
    const y0 = yGrafica + 80 + (linia + 1) * altLinia - 65;
    ctx.fillStyle = SUAU;
    ctx.fillRect(x0, y0, x1 - x0, 1.5);
    text(ts.t('col_partida'), MARGE + 30, y0 + 28, `600 18px ${COS}`);
    text(ts.t('col_preu'), MARGE + 30, y0 + 52, `400 17px ${COS}`, SUAU);
    resum.files.slice(linia * perLinia, (linia + 1) * perLinia).forEach((f, i) => {
      const centre = x0 + pas * (i + 0.5);
      const h = (f.resultat.persones / maxPersones) * altBarres;
      if (h > 0) barra(centre - ampleBarra / 2, y0 - h, ampleBarra, h, [4, 4, 0, 0], color(f.partida.preu));
      text(ts.persones(f.resultat), centre, y0 - h - 9, `700 20px ${COS}`, TINTA, 'center', pas - 4);
      text(String(f.numero), centre, y0 + 28, `600 18px ${COS}`, TINTA, 'center');
      text(ts.diners(f.partida.preu), centre, y0 + 52, `400 17px ${COS}`, SUAU, 'center', pas - 6);
    });
  }

  // ── Comparació entre preus: gent i diners, cada mesura amb la seva escala ──
  if (altPreus) {
    full(yPreus, altPreus);
    text(ts.t('img_segons_preu'), MARGE + 30, yPreus + 54, `400 38px ${MA}`, VERMELL);
    const xBarres = MARGE + 330;
    const ampleMesura = (x1 - xBarres) / 2;
    /** Llargada màxima de les barres: deixa lloc per al valor. */
    const llarg = ampleMesura - 160;
    const maxGent = Math.max(1, ...gent.preus.map((p) => p.persones));
    const maxPagat = Math.max(1, ...gent.preus.map((p) => p.pagat));
    text(ts.t('img_gent_mitjana'), xBarres, yPreus + 104, `600 20px ${COS}`);
    text(ts.t('img_pagat_mitjana'), xBarres + ampleMesura, yPreus + 104, `600 20px ${COS}`);
    gent.preus.forEach((p, i) => {
      const y = yPreus + 122 + i * ALT_PREU;
      const base = y + 33;
      text(ts.diners(p.preu), MARGE + 30, base, `700 24px ${COS}`, TINTA, 'left', 125);
      text(ts.partides(p.partides), MARGE + 165, base, `400 19px ${COS}`, SUAU, 'left', 150);
      const mesures: [number, string][] = [[p.persones / maxGent, String(p.persones)], [p.pagat / maxPagat, ts.diners(p.pagat)]];
      mesures.forEach(([proporcio, valor], j) => {
        const x = xBarres + j * ampleMesura;
        const w = proporcio * llarg;
        if (w > 0) barra(x, y + 10, w, 32, [0, 4, 4, 0], color(p.preu));
        text(valor, x + w + 12, base, `700 21px ${COS}`);
      });
    });
  }

  return new Promise((resol, rebutja) =>
    canvas.toBlob((blob) => (blob ? resol(blob) : rebutja(new Error('No s’ha pogut crear la imatge'))), 'image/png'),
  );
}
