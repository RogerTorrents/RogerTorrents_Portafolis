import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { Centims } from '../../models/quinto.model';
import { TraduccioService } from '../../services/traduccio.service';

/** Botons per triar un preu (o més d'un, segons `triats`). */
@Component({
  selector: 'app-selector-preu',
  template: `
    @for (preu of preus(); track preu) {
      <button type="button" [attr.aria-pressed]="triats().includes(preu)" (click)="triar.emit(preu)">{{ ts.diners(preu) }}</button>
    }
  `,
  styleUrl: './selector-preu.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { role: 'group' },
})
export class SelectorPreu {
  protected readonly ts = inject(TraduccioService);
  readonly preus = input.required<readonly Centims[]>();
  readonly triats = input.required<readonly Centims[]>();
  readonly triar = output<Centims>();
}
