import { Partida, Quinto } from '../models/quinto.model';
import { formatPercentatge, llegirDiners, llegirPercentatge, textDiners } from './diners.util';
import { barresPerLinia, resumirPublic } from './public.util';
import { calcular, errorTotal, repartir, resumir } from './repartiment.util';
import { crearXlsx, dataExcel, lletraColumna } from './xlsx.util';

const PARTS = [
  { id: 'e', nom: 'Entitat', pes: 2000, color: 0 },
  { id: 'p', nom: 'Pot', pes: 1000, color: 1 },
  { id: 'r', nom: 'Premi', pes: 7000, color: 2 },
];

describe('llegirDiners', () => {
  it.each([
    ['62', 6200], ['62,5', 6250], ['62.50', 6250], ['0,20', 20], ['0', 0], ['12,', 1200], [' 50 € ', 5000],
    ['1.234,50', 123450], ['1,234.50', 123450], ['1.234', 123400], ['1234,05', 123405], ['1000000', 100000000],
  ])('llegeix %s', (text, esperat) => expect(llegirDiners(text)).toBe(esperat));

  it.each(['', ' ', '-5', 'abc', '1,2,3', '1,234', '0.500', '12,345', '1e5', ',5', '1000001', '٣'])('rebutja "%s"', (text) =>
    expect(llegirDiners(text)).toBeNull());

  it('fa anada i tornada amb textDiners', () => {
    for (const c of [0, 1, 20, 50, 100, 1005, 123450]) {
      expect(llegirDiners(textDiners(c, 'ca'))).toBe(c);
      expect(llegirDiners(textDiners(c, 'en'))).toBe(c);
    }
  });
});

it('percentatges: llegeix i formata', () => {
  expect(llegirPercentatge('20')).toBe(2000);
  expect(llegirPercentatge('12,5 %')).toBe(1250);
  expect(llegirPercentatge('33.33')).toBe(3333);
  for (const dolent of ['', '101', '-1', '1,234', 'x']) expect(llegirPercentatge(dolent)).toBeNull();
  expect(formatPercentatge(1250, 'ca')).toBe('12,5');
});

describe('repartiment', () => {
  it('resta el canvi i reparteix 20/10/70', () => {
    const r = calcular({ preu: 50, total: 11250, canvi: 5000, parts: PARTS });
    expect(r.pagat).toBe(6250);
    expect(r.imports.map((x) => x.import)).toEqual([1250, 625, 4375]);
    expect([r.persones, r.quadra]).toEqual([125, true]);
  });

  it('avisa si no és múltiple del preu', () => {
    const r = calcular({ preu: 50, total: 11230, canvi: 5000, parts: PARTS });
    expect([r.persones, r.quadra]).toEqual([125, false]);
  });

  it('mai perd ni inventa cap cèntim', () => {
    const repartiments = [[2000, 1000, 7000], [3333, 3333, 3334], [10000], [0, 10000], [1, 9999], [1250, 1250, 2500, 2500, 2500]];
    for (const pesos of repartiments) {
      for (let q = 0; q < 3000; q++) {
        const imports = repartir(q, pesos);
        expect(imports.reduce((a, b) => a + b, 0)).toBe(q);
        imports.forEach((imp, i) => expect(Math.abs(imp - (q * pesos[i]) / 10000)).toBeLessThan(1));
      }
    }
    expect(repartir(100_000_000, [3333, 3333, 3334])).toEqual([33330000, 33330000, 33340000]);
  });

  it('valida el total', () => {
    expect(errorTotal(null, 0)).toBe('err_total');
    expect(errorTotal(4000, 5000)).toBe('err_total_menor');
    expect(errorTotal(5000, 5000)).toBe('err_total_igual');
    expect(errorTotal(5001, 5000)).toBeNull();
  });

  it('el resum manté les parts antigues i usa el nom actual', () => {
    const partida = (id: string, parts: Partida['parts']): Partida => ({ id, creada: 0, preu: 100, total: 1000, canvi: 0, parts });
    const quinto: Quinto = {
      id: 'q', nom: 'Q', creat: 0, preus: [100], canvi: 0, esborrany: null,
      parts: [{ ...PARTS[0], nom: 'Esplai', pes: 5000 }, { ...PARTS[2], pes: 5000 }],
      partides: [partida('1', PARTS), partida('2', [{ ...PARTS[0], pes: 5000 }, { ...PARTS[2], pes: 5000 }])],
    };
    const r = resumir(quinto);
    expect(r.parts.map((p) => p.nom)).toEqual(['Esplai', 'Premi', 'Pot']);
    expect(r.files[1].imports).toEqual([500, 500, null]);
    expect(r.totals).toEqual([700, 1200, 100]);
    expect(r.pagat).toBe(2000);
  });
});

describe('públic', () => {
  const files = (...dades: [preu: number, pagat: number][]) =>
    resumir({
      id: 'q', nom: 'Q', creat: 0, preus: [100], canvi: 0, esborrany: null, parts: PARTS,
      partides: dades.map(([preu, total], i) => ({ id: String(i), creada: 0, preu, total, canvi: 0, parts: PARTS })),
    }).files;

  it('mitjanes per preu, extrems i preu que més recapta', () => {
    const r = resumirPublic(files([100, 10000], [50, 6000], [100, 8000], [200, 12000]));
    expect(r?.mitjana).toBe(90);
    expect(r?.mesGent.numero).toBe(2);
    expect(r?.menysGent.numero).toBe(4);
    expect(r?.preus).toEqual([
      { preu: 50, partides: 1, persones: 120, pagat: 6000 },
      { preu: 100, partides: 2, persones: 90, pagat: 9000 },
      { preu: 200, partides: 1, persones: 60, pagat: 12000 },
    ]);
    expect(r?.mesRecapta?.preu).toBe(200);
  });

  it('sense partides, amb un sol preu o amb empat no destaca cap preu', () => {
    expect(resumirPublic([])).toBeNull();
    expect(resumirPublic(files([100, 500], [100, 900]))?.mesRecapta).toBeNull();
    expect(resumirPublic(files([100, 500], [50, 500]))?.mesRecapta).toBeNull();
  });

  it('reparteix les barres en línies equilibrades', () => {
    expect([1, 18, 19, 32, 40].map((n) => barresPerLinia(n))).toEqual([1, 18, 10, 16, 14]);
  });
});

it('xlsx: columnes, dates i signatura ZIP', () => {
  expect([0, 25, 26, 51, 52].map(lletraColumna)).toEqual(['A', 'Z', 'AA', 'AZ', 'BA']);
  expect(dataExcel(new Date(2026, 11, 25, 12).getTime())).toBeCloseTo(46381.5, 6);
  const text = new TextDecoder().decode(crearXlsx('Full', [[{ valor: '<a> & "b"' }]], [10]));
  expect(text.startsWith('PK')).toBe(true);
  expect(text).toContain('&lt;a&gt; &amp; &quot;b&quot;');
});
