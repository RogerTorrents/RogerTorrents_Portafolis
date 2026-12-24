import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { SonsService } from '../../services/sons.service';
import { TraduccioService } from '../../services/traduccio.service';

interface Bola {
  readonly nom: 'or' | 'neu' | 'ratlles';
  readonly ample: number;
  readonly alt: number;
  /** Graus que gira mentre cau. */
  readonly gir: number;
}

const BOLES: readonly Bola[] = [
  { nom: 'or', ample: 120, alt: 200, gir: -9 },
  { nom: 'neu', ample: 82, alt: 150, gir: 10 },
  { nom: 'ratlles', ample: 98, alt: 187, gir: -7 },
];

/** Mil·lisegons de la caiguda: el «cling» dels fitxers de so hi va sincronitzat. */
const DURADA = 850;

/** Boles penjades de la portada. En tocar-ne una, cau i desapareix fins que es torna a entrar. */
@Component({
  selector: 'app-boles',
  template: `
    @for (bola of boles; track bola.nom) {
      <button #boto type="button" [class]="'bola bola--' + bola.nom" [class.caiguda]="caigudes().includes(bola.nom)"
        [attr.aria-label]="ts.t('bola')" (click)="caure(bola, boto, imatge)">
        <img #imatge [src]="'cartell/bola-' + bola.nom + '.webp'" alt="" [width]="bola.ample" [height]="bola.alt" draggable="false" />
      </button>
    }
  `,
  styleUrl: './boles.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Boles {
  protected readonly ts = inject(TraduccioService);
  private readonly so = inject(SonsService);
  protected readonly boles = BOLES;
  protected readonly caigudes = signal<readonly string[]>([]);
  private readonly caient = new Set<string>();

  constructor() {
    this.so.preparar(...BOLES.map((b) => `bola-${b.nom}` as const));
  }

  protected caure(bola: Bola, boto: HTMLElement, imatge: HTMLElement): void {
    if (this.caient.has(bola.nom)) return;
    this.caient.add(bola.nom);
    this.so.sonar(`bola-${bola.nom}`);

    const quiet = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let fotogrames: Keyframe[] = [{ opacity: 1 }, { opacity: 0 }];
    if (!quiet) {
      // Fixa a la finestra: passa per davant de tot i no allarga la pàgina mentre cau.
      // El botó conserva el lloc perquè les altres boles no es moguin.
      const { left, top, width, height } = boto.getBoundingClientRect();
      Object.assign(boto.style, { width: `${width}px`, height: `${height}px` });
      Object.assign(imatge.style, { position: 'fixed', zIndex: '5', left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${height}px` });
      // `translate` i `rotate` se sumen al balanceig, que va per `transform`.
      fotogrames = [
        { translate: '0 0', rotate: '0deg' },
        { translate: `0 ${window.innerHeight - top + 40}px`, rotate: `${bola.gir}deg` },
      ];
    }
    const animacio = imatge.animate(fotogrames, { duration: quiet ? 250 : DURADA, easing: quiet ? 'linear' : 'cubic-bezier(0.5, 0, 0.9, 0.7)', fill: 'forwards' });
    animacio.onfinish = () => this.caigudes.update((c) => [...c, bola.nom]);
  }
}
