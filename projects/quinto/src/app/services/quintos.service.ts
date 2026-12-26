import { Injectable, computed, signal } from '@angular/core';
import { ConfigQuinto, Esborrany, Part, Partida, Quinto } from '../models/quinto.model';
import { nouId } from '../utils/id.util';
import { PES_TOTAL } from '../utils/repartiment.util';

const CLAU = 'quinto.dades.v1';
/** On es guarda una còpia si les dades desades no es poden llegir. */
const CLAU_MALMESES = 'quinto.dades.malmeses';

type Objecte = Record<string, unknown>;
const esObjecte = (v: unknown): v is Objecte => typeof v === 'object' && v !== null;
const esEnter = (v: unknown): v is number => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
const esText = (v: unknown): v is string => typeof v === 'string';

function esPart(v: unknown): v is Part {
  return esObjecte(v) && esText(v['id']) && esText(v['nom']) && esEnter(v['pes']) && esEnter(v['color']);
}
function sonParts(v: unknown): v is Part[] {
  return Array.isArray(v) && v.every(esPart) && v.reduce((s: number, p: Part) => s + p.pes, 0) === PES_TOTAL;
}
function esPartida(v: unknown): v is Partida {
  return (
    esObjecte(v) && esText(v['id']) && esEnter(v['creada']) && esEnter(v['preu']) && v['preu'] > 0 &&
    esEnter(v['total']) && esEnter(v['canvi']) && v['total'] >= v['canvi'] && sonParts(v['parts'])
  );
}
function esEsborrany(v: unknown): v is Esborrany | null {
  return v === null || (esObjecte(v) && esText(v['total']) && (v['preu'] === null || esEnter(v['preu'])));
}
function esQuinto(v: unknown): v is Quinto {
  return (
    esObjecte(v) && esText(v['id']) && esText(v['nom']) && esEnter(v['creat']) && esEnter(v['canvi']) &&
    Array.isArray(v['preus']) && v['preus'].every(esEnter) && sonParts(v['parts']) &&
    Array.isArray(v['partides']) && v['partides'].every(esPartida) && esEsborrany(v['esborrany'])
  );
}

/**
 * Tots els quintos del dispositiu. Cada canvi es desa a `localStorage` a
 * l'instant: si l'app es tanca a mitja partida, es pot continuar on era.
 */
@Injectable({ providedIn: 'root' })
export class QuintosService {
  private readonly dades = signal<readonly Quinto[]>(this.llegir());
  private readonly actiuId = signal<string | null>(null);

  /** Els més recents primer. */
  readonly quintos = computed(() => [...this.dades()].sort((a, b) => b.creat - a.creat));
  readonly actiu = computed(() => this.dades().find((q) => q.id === this.actiuId()) ?? null);
  /** `true` si el navegador no ha deixat desar (emmagatzematge ple o bloquejat). */
  readonly errorDesat = signal(false);

  constructor() {
    // Si el mateix quinto és obert en una altra pestanya, totes veuen el mateix.
    window.addEventListener('storage', (ev: StorageEvent) => {
      if (ev.key === CLAU || ev.key === null) this.dades.set(this.llegir());
    });
  }

  obrir(id: string): void {
    this.actiuId.set(id);
    this.protegir();
  }

  tancar(): void {
    this.actiuId.set(null);
  }

  crear(config: ConfigQuinto): void {
    const quinto: Quinto = { ...config, id: nouId(), creat: Date.now(), partides: [], esborrany: null };
    this.desar([...this.dades(), quinto]);
    this.obrir(quinto.id);
  }

  /** Canvia la configuració del quinto obert; només afecta les partides noves. */
  configurar(config: ConfigQuinto): void {
    this.modificar((q) => ({
      ...q,
      ...config,
      esborrany: q.esborrany && {
        ...q.esborrany,
        preu: q.esborrany.preu !== null && config.preus.includes(q.esborrany.preu) ? q.esborrany.preu : null,
      },
    }));
  }

  eliminar(id: string): void {
    this.desar(this.dades().filter((q) => q.id !== id));
  }

  iniciarPartida(): void {
    // Amb un sol preu possible no cal fer-lo triar.
    this.modificar((q) => ({ ...q, esborrany: { preu: q.preus.length === 1 ? q.preus[0] : null, total: '' } }));
  }

  actualitzarEsborrany(canvis: Partial<Esborrany>): void {
    this.modificar((q) => (q.esborrany ? { ...q, esborrany: { ...q.esborrany, ...canvis } } : q));
  }

  cancelarPartida(): void {
    this.modificar((q) => ({ ...q, esborrany: null }));
  }

  /** Afegeix la partida calculada i en retorna l'id. */
  afegirPartida(preu: number, total: number): string {
    const id = nouId();
    this.modificar((q) => ({
      ...q,
      esborrany: null,
      partides: [...q.partides, { id, creada: Date.now(), preu, total, canvi: q.canvi, parts: q.parts }],
    }));
    return id;
  }

  modificarPartida(id: string, canvis: Pick<Partida, 'preu' | 'total' | 'canvi'>): void {
    this.modificar((q) => ({ ...q, partides: q.partides.map((p) => (p.id === id ? { ...p, ...canvis } : p)) }));
  }

  eliminarPartida(id: string): void {
    this.modificar((q) => ({ ...q, partides: q.partides.filter((p) => p.id !== id) }));
  }

  /**
   * Demana al navegador que no esborri les dades si el dispositiu va just
   * d'espai. Pot dir que no; en aquest cas es desen igual, amb la protecció normal.
   */
  private protegir(): void {
    navigator.storage?.persist?.().catch(() => undefined);
  }

  private modificar(canvi: (q: Quinto) => Quinto): void {
    const id = this.actiuId();
    this.desar(this.dades().map((q) => (q.id === id ? canvi(q) : q)));
  }

  private desar(quintos: readonly Quinto[]): void {
    this.dades.set(quintos);
    try {
      localStorage.setItem(CLAU, JSON.stringify(quintos));
      this.errorDesat.set(false);
    } catch {
      this.errorDesat.set(true);
    }
  }

  private llegir(): readonly Quinto[] {
    try {
      const text = localStorage.getItem(CLAU);
      if (text === null) return [];
      const valids = this.interpretar(text);
      if (valids.malmesos) localStorage.setItem(CLAU_MALMESES, text);
      return valids.quintos;
    } catch {
      return [];
    }
  }

  /** Recupera els quintos correctes encara que n'hi hagi algun de malmès. */
  private interpretar(text: string): { quintos: readonly Quinto[]; malmesos: boolean } {
    try {
      const cru: unknown = JSON.parse(text);
      if (!Array.isArray(cru)) return { quintos: [], malmesos: true };
      const quintos = cru.filter(esQuinto);
      return { quintos, malmesos: quintos.length !== cru.length };
    } catch {
      return { quintos: [], malmesos: true };
    }
  }
}
