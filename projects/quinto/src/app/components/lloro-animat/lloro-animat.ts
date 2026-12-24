import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, signal, viewChild, viewChildren } from '@angular/core';
import { TraduccioService } from '../../services/traduccio.service';
import { VeuLloroService } from '../../services/veu-lloro.service';

/** Fotogrames de `public/lloro/`: tots tenen la mateixa mida i el cos al mateix lloc. */
const FOTOGRAMES = ['obert', 'mig-1', 'mig-2', 'tancat', 'mig-3', 'mig-4', 'mira-1', 'mira-2'] as const;
type Fotograma = (typeof FOTOGRAMES)[number];

/** Fotograma i quants mil·lisegons es queda a la pantalla. */
type Pas = readonly [Fotograma, number];

const TANCAR: readonly Pas[] = [['mig-1', 50], ['mig-2', 50]];
const OBRIR: readonly Pas[] = [['mig-3', 50], ['mig-4', 60]];
const PARPELLEIG: readonly Pas[] = [...TANCAR, ['tancat', 90], ...OBRIR];
const RIALLA: readonly Pas[] = [...TANCAR, ['tancat', 1100], ...OBRIR];
const MIRADA: readonly Pas[] = [['mira-1', 900], ['mira-2', 1000], ['mira-1', 250]];

/** Gestos en bucle: sobretot parpelleja, i de tant en tant mira o riu. */
const GESTOS: readonly (readonly Pas[])[] = [
  PARPELLEIG,
  MIRADA,
  [...PARPELLEIG, ['obert', 130], ...PARPELLEIG],
  RIALLA,
];

/** Resposta al toc: riu mentre parla i acaba mirant. */
function resposta(durada: number): readonly Pas[] {
  return [...TANCAR, ['tancat', Math.max(500, durada - 300)], ...OBRIR, ['mira-1', 350]];
}

/** Lloro animat: parpelleja, riu, mira i es balanceja. En tocar-lo, diu una frase i fa un saltet. */
@Component({
  selector: 'app-lloro-animat',
  template: `
    <button #boto type="button" [attr.aria-label]="ts.t('lloro')" (click)="tocar()">
      @for (f of fotogrames; track f) {
        <img #imatge [src]="'lloro/' + f + '.webp'" alt="" width="560" height="708" draggable="false" [class.visible]="f === actual()" />
      }
    </button>
  `,
  styleUrl: './lloro-animat.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LloroAnimat implements AfterViewInit {
  protected readonly ts = inject(TraduccioService);
  protected readonly fotogrames = FOTOGRAMES;
  protected readonly actual = signal<Fotograma>('obert');

  private readonly imatges = viewChildren<ElementRef<HTMLImageElement>>('imatge');
  private readonly boto = viewChild.required<ElementRef<HTMLButtonElement>>('boto');
  private readonly veu = inject(VeuLloroService);
  /** `false` si les imatges no han carregat o es demana menys moviment. */
  private animable = false;
  private properGest = 0;
  private temporitzador: ReturnType<typeof setTimeout> | undefined;
  private destruit = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destruit = true;
      clearTimeout(this.temporitzador);
      this.veu.callar();
    });
  }

  async ngAfterViewInit(): Promise<void> {
    this.veu.preparar();
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    try {
      // Fins que no hi són tots no es mou: així cap fotograma surt buit.
      await Promise.all(this.imatges().map((i) => i.nativeElement.decode()));
    } catch {
      return;
    }
    this.animable = true;
    this.gest();
  }

  protected tocar(): void {
    const durada = this.veu.parlar();
    if (!this.animable) return;
    this.boto().nativeElement.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-9%) rotate(-5deg)', offset: 0.25 },
        { transform: 'translateY(0) rotate(4deg)', offset: 0.5 },
        { transform: 'translateY(-4%) rotate(-2deg)', offset: 0.72 },
        { transform: 'none' },
      ],
      { duration: 750, easing: 'ease-in-out' },
    );
    clearTimeout(this.temporitzador);
    this.reproduir(resposta(durada), () => this.gest());
  }

  private gest(): void {
    const gest = GESTOS[this.properGest++ % GESTOS.length];
    const espera = 1400 + Math.random() * 2200;
    this.reproduir([['obert', espera], ...gest], () => this.gest());
  }

  private reproduir(passos: readonly Pas[], final: () => void): void {
    if (this.destruit) return;
    const [pas, ...resta] = passos;
    if (!pas) return final();
    this.actual.set(pas[0]);
    this.temporitzador = setTimeout(() => this.reproduir(resta, final), pas[1]);
  }
}
