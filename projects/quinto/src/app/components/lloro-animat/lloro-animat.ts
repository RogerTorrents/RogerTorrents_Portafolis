import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, signal, viewChildren } from '@angular/core';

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

/** Lloro de la portada: parpelleja, riu, gira el cap i es balanceja a la branca. */
@Component({
  selector: 'app-lloro-animat',
  template: `
    @for (f of fotogrames; track f) {
      <img #imatge [src]="'lloro/' + f + '.webp'" alt="" width="560" height="708" [class.visible]="f === actual()" />
    }
  `,
  styleUrl: './lloro-animat.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
})
export class LloroAnimat implements AfterViewInit {
  protected readonly fotogrames = FOTOGRAMES;
  protected readonly actual = signal<Fotograma>('obert');

  private readonly imatges = viewChildren<ElementRef<HTMLImageElement>>('imatge');
  private temporitzador: ReturnType<typeof setTimeout> | undefined;
  private destruit = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destruit = true;
      clearTimeout(this.temporitzador);
    });
  }

  async ngAfterViewInit(): Promise<void> {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    try {
      // Fins que no hi són tots no es mou: així cap fotograma surt buit.
      await Promise.all(this.imatges().map((i) => i.nativeElement.decode()));
    } catch {
      return;
    }
    this.gest(0);
  }

  private gest(index: number): void {
    const espera = 1400 + Math.random() * 2200;
    this.reproduir([['obert', espera], ...GESTOS[index % GESTOS.length]], () => this.gest(index + 1));
  }

  private reproduir(passos: readonly Pas[], final: () => void): void {
    if (this.destruit) return;
    const [pas, ...resta] = passos;
    if (!pas) return final();
    this.actual.set(pas[0]);
    this.temporitzador = setTimeout(() => this.reproduir(resta, final), pas[1]);
  }
}
