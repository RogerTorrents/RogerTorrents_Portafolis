import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { SonsService } from '../../services/sons.service';
import { TraduccioService } from '../../services/traduccio.service';

const SONS = ['estrella-1', 'estrella-2', 'estrella-3'] as const;

/** Estrelles de la portada: en tocar-ne una, fa una volta i sona. */
@Component({
  selector: 'app-estrelles',
  template: `
    @for (so of sons; track so; let i = $index) {
      <button type="button" [attr.aria-label]="ts.t('estrella')" (click)="girar(i)">
        <img src="cartell/estrella.webp" alt="" width="116" height="116" draggable="false" [style.rotate.deg]="voltes()[i] * 360" />
      </button>
    }
  `,
  styleUrl: './estrelles.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Estrelles {
  protected readonly ts = inject(TraduccioService);
  private readonly so = inject(SonsService);
  protected readonly sons = SONS;
  /** Voltes acumulades: si es toca mentre gira, continua sense cap salt. */
  protected readonly voltes = signal<readonly number[]>(SONS.map(() => 0));

  constructor() {
    this.so.preparar(...SONS);
  }

  protected girar(i: number): void {
    this.so.sonar(SONS[i]);
    this.voltes.update((v) => v.map((n, j) => (j === i ? n + 1 : n)));
  }
}
