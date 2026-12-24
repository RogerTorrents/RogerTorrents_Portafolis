import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { TraduccioService } from '../../services/traduccio.service';
import { FilaResum, Resum } from '../../utils/repartiment.util';

/** Taula de partides (la més nova a dalt); en estret, cada fila és una fitxa. */
@Component({
  selector: 'app-taula',
  templateUrl: './taula.html',
  styleUrl: './taula.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Taula {
  protected readonly ts = inject(TraduccioService);
  readonly resum = input.required<Resum>();
  readonly modificar = output<FilaResum>();
  readonly eliminar = output<FilaResum>();

  protected readonly files = computed(() => [...this.resum().files].reverse());
}
