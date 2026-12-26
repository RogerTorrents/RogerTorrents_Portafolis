import { TestBed } from '@angular/core/testing';
import { ConfigQuinto } from '../models/quinto.model';
import { QuintosService } from './quintos.service';

const CLAU = 'quinto.dades.v1';
const CONFIG: ConfigQuinto = {
  nom: 'Prova', preus: [50, 100], canvi: 5000,
  parts: [{ id: 'e', nom: 'Entitat', pes: 3000, color: 0 }, { id: 'r', nom: 'Premi', pes: 7000, color: 2 }],
};

/** Servei nou, com si es tornés a obrir l'app. */
function reobrir(): QuintosService {
  TestBed.resetTestingModule();
  return TestBed.inject(QuintosService);
}

describe('QuintosService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it('recupera les partides i la partida a mitges en reobrir', () => {
    const s = reobrir();
    s.crear(CONFIG);
    s.afegirPartida(50, 11250);
    s.iniciarPartida();
    s.actualitzarEsborrany({ preu: 100, total: '80,' });

    const s2 = reobrir();
    expect(s2.actiu()).toBeNull();
    s2.obrir(s2.quintos()[0].id);
    expect(s2.actiu()?.partides.length).toBe(1);
    expect(s2.actiu()?.esborrany).toEqual({ preu: 100, total: '80,' });
  });

  it('la configuració nova no toca les partides calculades', () => {
    const s = reobrir();
    s.crear(CONFIG);
    s.afegirPartida(50, 11250);
    s.configurar({ ...CONFIG, canvi: 100, preus: [100], parts: [{ ...CONFIG.parts[0], pes: 10000 }] });
    s.afegirPartida(100, 1100);
    const [vella, nova] = s.actiu()!.partides;
    expect([vella.canvi, vella.parts.length]).toEqual([5000, 2]);
    expect([nova.canvi, nova.parts.length]).toEqual([100, 1]);
  });

  it('modifica i elimina només la partida indicada', () => {
    const s = reobrir();
    s.crear(CONFIG);
    const a = s.afegirPartida(50, 6000);
    const b = s.afegirPartida(50, 7000);
    s.modificarPartida(a, { preu: 100, total: 8000, canvi: 0 });
    expect(s.actiu()?.partides.map((p) => p.total)).toEqual([8000, 7000]);
    s.eliminarPartida(a);
    expect(s.actiu()?.partides.map((p) => p.id)).toEqual([b]);
  });

  it('salva els quintos bons si n\'hi ha un de malmès, i en guarda còpia', () => {
    const s = reobrir();
    s.crear(CONFIG);
    const malmes = JSON.stringify([...(JSON.parse(localStorage.getItem(CLAU)!) as unknown[]), { id: 3 }]);
    localStorage.setItem(CLAU, malmes);
    expect(reobrir().quintos().length).toBe(1);
    expect(localStorage.getItem('quinto.dades.malmeses')).toBe(malmes);
    localStorage.setItem(CLAU, '{trencat');
    expect(reobrir().quintos()).toEqual([]);
  });

  it('avisa si el navegador no deixa desar', () => {
    const s = reobrir();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('ple'); });
    s.crear(CONFIG);
    expect(s.errorDesat()).toBe(true);
    expect(s.actiu()?.nom).toBe('Prova');
  });

  it('demana emmagatzematge permanent en obrir un quinto, encara que el navegador ho refusi', () => {
    const persist = vi.fn().mockRejectedValue(new Error('no'));
    vi.stubGlobal('navigator', { storage: { persist } });
    const s = reobrir();
    s.crear(CONFIG);
    expect(persist).toHaveBeenCalledOnce();
    expect(s.quintos()).toHaveLength(1);
    vi.unstubAllGlobals();
  });
});
