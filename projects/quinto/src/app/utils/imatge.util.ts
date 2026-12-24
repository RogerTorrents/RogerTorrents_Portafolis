import { Quinto } from '../models/quinto.model';
import type { TraduccioService } from '../services/traduccio.service';
import { marquesEix, salteigEtiquetes } from './eix.util';
import { Resum } from './repartiment.util';

const GROC = '#efd66f';
const VERMELL = '#ae2823';
const TINTA = '#1a1c12';
const SUAU = '#56543f';
const PAPER = '#fffdf4';
const LINIA = '#e6dcb4';
const GROC_CLAR = '#faf0c4';
export const COLORS_PARTS = ['#ae2823', '#c98412', '#1f66c1', '#5a9c25', '#8a4fa0'] as const;

const MARGE = 70;
const ALT_FILA = 54;
const ALT_CAP = 76;
const ALT_TOTAL = 84;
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

/** Pòster PNG amb la gràfica i la taula, pensat per compartir. */
export async function dibuixarImatge(quinto: Quinto, resum: Resum, ts: TraduccioService): Promise<Blob> {
  const [retol, lloro] = await Promise.all([
    carregarImatge('cartell/quinto.svg'),
    carregarImatge('cartell/lloro.webp'),
    document.fonts.load(`600 20px ${COS}`),
    document.fonts.load(`700 20px ${COS}`),
    document.fonts.load(`400 20px ${COS}`),
    document.fonts.load(`400 20px ${MA}`),
  ]);

  const columnes = 6 + resum.parts.length;
  const ample = Math.max(1400, MARGE * 2 + 60 + columnes * 135);
  const altCap = 330;
  const altGrafica = 520;
  const altTaula = ALT_CAP + resum.files.length * ALT_FILA + ALT_TOTAL;
  const alt = altCap + altGrafica + 30 + altTaula + MARGE;

  const canvas = document.createElement('canvas');
  // Un canvas massa alt falla a iOS (màx. ~16 MP): amb moltes partides es redueix l'escala.
  const escala = Math.min(1.5, Math.sqrt(16_000_000 / (ample * alt)), 16_000 / alt);
  canvas.width = Math.floor(ample * escala);
  canvas.height = Math.floor(alt * escala);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas no disponible');
  ctx.scale(escala, escala);
  ctx.textBaseline = 'alphabetic';

  const text = (t: string, x: number, y: number, font: string, color: string = TINTA, alinea: CanvasTextAlign = 'left'): void => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = alinea;
    ctx.fillText(t, x, y);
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
  ctx.drawImage(lloro, ample - MARGE - 210, 45, 210, 210 * (448 / 352));
  ctx.font = `400 52px ${MA}`;
  text(encabir(ctx, quinto.nom, ample - MARGE * 2 - 260), MARGE, 238, `400 52px ${MA}`, VERMELL);
  text(`${ts.data(quinto.creat)} · ${ts.partides(resum.files.length)}`, MARGE, 280, `600 25px ${COS}`);

  // ── Gràfica ──
  full(altCap, altGrafica);
  const x0 = MARGE + 130;
  const x1 = ample - MARGE - 35;
  const y0 = altCap + altGrafica - 60;
  const y1 = altCap + 125;
  let xLlegenda = MARGE + 30;
  const maxLlegenda = (ample - MARGE * 2 - 60) / resum.parts.length - 68;
  resum.parts.forEach((part, i) => {
    ctx.fillStyle = COLORS_PARTS[part.color % COLORS_PARTS.length];
    ctx.fillRect(xLlegenda, altCap + 37, 20, 20);
    ctx.font = `600 21px ${COS}`;
    const nom = encabir(ctx, part.nom, maxLlegenda);
    text(nom, xLlegenda + 30, altCap + 54, ctx.font);
    const ampleNom = ctx.measureText(nom).width;
    const total = ts.diners(resum.totals[i]);
    text(total, xLlegenda + 30, altCap + 84, `700 25px ${COS}`);
    xLlegenda += 30 + Math.max(ampleNom, ctx.measureText(total).width) + 38;
  });
  const marques = marquesEix(Math.max(...resum.files.map((f) => f.resultat.pagat)));
  const sostre = marques[marques.length - 1];
  for (const marca of marques) {
    const y = y0 - (marca / sostre) * (y0 - y1);
    ctx.fillStyle = marca === 0 ? SUAU : LINIA;
    ctx.fillRect(x0, y, x1 - x0, 1.5);
    text(ts.diners(marca), x0 - 14, y + 6, `400 18px ${COS}`, SUAU, 'right');
  }
  const pas = (x1 - x0) / resum.files.length;
  const ampleBarra = Math.min(60, pas * 0.7);
  const salteig = salteigEtiquetes(resum.files.length);
  resum.files.forEach((f, i) => {
    const centre = x0 + pas * (i + 0.5);
    let y = y0;
    f.imports.forEach((imp, j) => {
      if (!imp) return;
      const h = (imp / sostre) * (y0 - y1);
      ctx.fillStyle = COLORS_PARTS[resum.parts[j].color % COLORS_PARTS.length];
      ctx.fillRect(centre - ampleBarra / 2, y - h, ampleBarra, Math.max(1, h - 2));
      y -= h;
    });
    if (i % salteig === 0) text(String(f.numero), centre, y0 + 28, `600 18px ${COS}`, TINTA, 'center');
  });

  // ── Taula: capçalera vermella, files alternes i total destacat ──
  const yTaula = altCap + altGrafica + 30;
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
  // Ratlla del color de cada part a sota del seu total: lliga la taula amb la gràfica.
  resum.parts.forEach((part, i) => {
    ctx.fillStyle = COLORS_PARTS[part.color % COLORS_PARTS.length];
    ctx.fillRect(dreta(5 + i) + 16, yTotal + ALT_TOTAL - 20, ampleCol - 16, 7);
  });
  text(ts.t('total_acumulat'), inici, yTotal + 48, `400 38px ${MA}`, GROC);
  [resum.pagat, ...resum.totals].forEach((v, i) => cella(ts.diners(v), 5 + i, yTotal + 46, `700 23px ${COS}`, PAPER));
  ctx.restore();

  return new Promise((resol, rebutja) =>
    canvas.toBlob((blob) => (blob ? resol(blob) : rebutja(new Error('No s’ha pogut crear la imatge'))), 'image/png'),
  );
}
