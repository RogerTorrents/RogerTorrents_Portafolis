import { ChangeDetectionStrategy, Component, ElementRef, OnInit, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { Centims, ConfigQuinto, Quinto } from '../../models/quinto.model';
import { TraduccioService } from '../../services/traduccio.service';
import { formatPercentatge, llegirDiners, llegirPercentatge, textDiners } from '../../utils/diners.util';
import { nouId } from '../../utils/id.util';
import { PES_TOTAL, resumir } from '../../utils/repartiment.util';
import { CampDiners } from '../camp-diners/camp-diners';
import { SelectorPreu } from '../selector-preu/selector-preu';

const PREUS_HABITUALS: readonly Centims[] = [20, 50, 100, 200, 300, 500];
const PREU_MAXIM: Centims = 100_000;
const MAX_PARTS = 5;

/** Part mentre s'edita: el percentatge és el text tal com s'escriu. */
interface PartEditada {
  readonly id: string;
  readonly nom: string;
  readonly pes: string;
  readonly color: number;
}

/** Formulari per crear un quinto o canviar la configuració del que hi ha obert. */
@Component({
  selector: 'app-configuracio',
  imports: [CampDiners, SelectorPreu],
  templateUrl: './configuracio.html',
  styleUrl: './configuracio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Configuracio implements OnInit {
  protected readonly ts = inject(TraduccioService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Quinto que es configura, o `null` si se'n crea un de nou. */
  readonly quinto = input<Quinto | null>(null);
  readonly acceptar = output<ConfigQuinto>();
  readonly cancelar = output<void>();

  private readonly campPreu = viewChild.required<CampDiners>('campPreu');

  protected readonly maxParts = MAX_PARTS;
  protected readonly nom = signal('');
  protected readonly preus = signal<readonly Centims[]>([]);
  protected readonly extres = signal<readonly Centims[]>([]);
  protected readonly preuNou = signal('');
  protected readonly errorPreuNou = signal('');
  protected readonly canvi = signal('');
  protected readonly parts = signal<readonly PartEditada[]>([]);
  /** Els errors només es mostren després del primer intent d'iniciar. */
  protected readonly intentat = signal(false);

  protected readonly opcions = computed(() => [...PREUS_HABITUALS, ...this.extres()].sort((a, b) => a - b));

  protected readonly suma = computed<number | null>(() => {
    const pesos = this.parts().map((p) => llegirPercentatge(p.pes));
    return pesos.every((p) => p !== null) ? pesos.reduce((a, b) => a + b, 0) : null;
  });
  protected readonly sumaCorrecta = computed(() => this.suma() === PES_TOTAL);
  protected readonly textSuma = computed(() => {
    const suma = this.suma();
    if (suma === null) return this.ts.t('err_parts_pes');
    if (suma === PES_TOTAL) return this.ts.t('suma_be');
    const num = (pes: number): string => formatPercentatge(pes, this.ts.idioma());
    return this.ts.t(suma < PES_TOTAL ? 'suma_falta' : 'suma_sobra', num(suma), num(Math.abs(PES_TOTAL - suma)));
  });

  protected readonly errorNom = computed(() => (this.nom().trim() ? '' : this.ts.t('err_nom')));
  protected readonly errorPreus = computed(() => (this.preus().length ? '' : this.ts.t('err_preus')));
  protected readonly errorCanvi = computed(() => (llegirDiners(this.canvi()) === null ? this.ts.t('err_canvi') : ''));
  protected readonly errorParts = computed(() => {
    const noms = this.parts().map((p) => p.nom.trim().toLowerCase());
    if (noms.some((n) => !n) || new Set(noms).size !== noms.length) return this.ts.t('err_parts_nom');
    if (this.suma() === null) return this.ts.t('err_parts_pes');
    return this.sumaCorrecta() ? '' : this.ts.t('err_parts_suma');
  });

  ngOnInit(): void {
    const q = this.quinto();
    if (!q) {
      this.parts.set([
        { id: nouId(), nom: this.ts.t('part_entitat'), pes: '20', color: 0 },
        { id: nouId(), nom: this.ts.t('part_pot'), pes: '10', color: 1 },
        { id: nouId(), nom: this.ts.t('part_premi'), pes: '70', color: 2 },
      ]);
      return;
    }
    const idioma = this.ts.idioma();
    this.nom.set(q.nom);
    this.preus.set(q.preus);
    this.extres.set(q.preus.filter((p) => !PREUS_HABITUALS.includes(p)));
    this.canvi.set(textDiners(q.canvi, idioma));
    this.parts.set(q.parts.map((p) => ({ ...p, pes: formatPercentatge(p.pes, idioma) })));
  }

  protected valorDe(ev: Event): string {
    return (ev.target as HTMLInputElement).value;
  }

  protected alternarPreu(preu: Centims): void {
    this.preus.update((ps) => (ps.includes(preu) ? ps.filter((p) => p !== preu) : [...ps, preu]));
  }

  protected afegirPreu(): void {
    const preu = llegirDiners(this.preuNou());
    if (preu === null || preu <= 0 || preu > PREU_MAXIM) {
      this.errorPreuNou.set(this.ts.t('err_preu'));
      return;
    }
    if (this.preus().includes(preu)) {
      this.errorPreuNou.set(this.ts.t('err_preu_repetit'));
      return;
    }
    if (!this.opcions().includes(preu)) this.extres.update((e) => [...e, preu]);
    this.preus.update((ps) => [...ps, preu]);
    this.preuNou.set('');
    this.campPreu().buidar();
    this.errorPreuNou.set('');
  }

  protected escriurePreuNou(valor: string): void {
    this.preuNou.set(valor);
    this.errorPreuNou.set('');
  }

  protected canviarPart(id: string, canvis: Partial<Pick<PartEditada, 'nom' | 'pes'>>): void {
    this.parts.update((ps) => ps.map((p) => (p.id === id ? { ...p, ...canvis } : p)));
  }

  protected afegirPart(): void {
    const q = this.quinto();
    const enUs = this.parts().map((p) => p.color);
    const historics = q ? resumir(q).parts.map((p) => p.color) : [];
    const colors = Array.from({ length: MAX_PARTS }, (_, i) => i);
    // Primer un color que no s'hagi fet servir mai; si no en queden, un de lliure ara.
    const color = colors.find((c) => !enUs.includes(c) && !historics.includes(c)) ?? colors.find((c) => !enUs.includes(c)) ?? 0;
    this.parts.update((ps) => [...ps, { id: nouId(), nom: '', pes: '0', color }]);
  }

  protected treurePart(id: string): void {
    this.parts.update((ps) => ps.filter((p) => p.id !== id));
  }

  protected enviar(ev: Event): void {
    ev.preventDefault();
    // Un preu escrit però no afegit: s'afegeix sol, no es perd sense avisar.
    if (this.preuNou().trim()) this.afegirPreu();
    this.intentat.set(true);
    const canvi = llegirDiners(this.canvi());
    if (this.errorNom() || this.errorPreus() || this.errorPreuNou() || this.errorParts() || canvi === null) {
      setTimeout(() => this.element.nativeElement.querySelector('.error')?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    this.acceptar.emit({
      nom: this.nom().trim(),
      preus: [...this.preus()].sort((a, b) => a - b),
      canvi,
      parts: this.parts().map((p) => ({ id: p.id, nom: p.nom.trim(), pes: llegirPercentatge(p.pes) ?? 0, color: p.color })),
    });
  }
}
