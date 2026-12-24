import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { Centims, Esborrany, Quinto } from '../../models/quinto.model';
import { QuintosService } from '../../services/quintos.service';
import { TraduccioService } from '../../services/traduccio.service';
import { llegirDiners } from '../../utils/diners.util';
import { errorTotal } from '../../utils/repartiment.util';
import { CampDiners } from '../camp-diners/camp-diners';
import { SelectorPreu } from '../selector-preu/selector-preu';

/** Partida en curs: preu, total recollit i botó de calcular. */
@Component({
  selector: 'app-partida-nova',
  imports: [CampDiners, SelectorPreu],
  templateUrl: './partida-nova.html',
  styleUrl: './partida-nova.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PartidaNova {
  protected readonly ts = inject(TraduccioService);
  private readonly servei = inject(QuintosService);

  readonly quinto = input.required<Quinto>();
  readonly esborrany = input.required<Esborrany>();
  /** Id de la partida acabada de calcular. */
  readonly calculada = output<string>();

  private readonly camp = viewChild.required(CampDiners);
  protected readonly intentat = signal(false);

  protected readonly triats = computed(() => {
    const preu = this.esborrany().preu;
    return preu === null ? [] : [preu];
  });
  protected readonly errorPreu = computed(() => (this.intentat() && this.esborrany().preu === null ? this.ts.t('err_preu_partida') : ''));
  protected readonly error = computed(() => {
    if (!this.intentat()) return '';
    const { canvi } = this.quinto();
    const error = errorTotal(llegirDiners(this.esborrany().total), canvi);
    return error ? this.ts.t(error, this.ts.diners(canvi)) : '';
  });
  /** Avisa (sense bloquejar) si el que s'ha pagat no quadra amb el preu del cartró. */
  protected readonly avis = computed(() => {
    const { preu, total } = this.esborrany();
    const recollit = llegirDiners(total);
    if (preu === null || recollit === null) return '';
    const pagat = recollit - this.quinto().canvi;
    return pagat > 0 && pagat % preu !== 0 ? this.ts.t('avis_multiple', this.ts.diners(pagat), this.ts.diners(preu)) : '';
  });

  protected triar(preu: Centims): void {
    this.servei.actualitzarEsborrany({ preu });
    this.camp().enfocar();
  }

  protected escriure(total: string): void {
    this.intentat.set(false);
    this.servei.actualitzarEsborrany({ total });
  }

  protected cancelar(): void {
    this.servei.cancelarPartida();
  }

  protected calcular(ev: Event): void {
    ev.preventDefault();
    this.intentat.set(true);
    const { preu, total } = this.esborrany();
    const recollit = llegirDiners(total);
    if (preu === null || recollit === null || errorTotal(recollit, this.quinto().canvi)) return;
    this.calculada.emit(this.servei.afegirPartida(preu, recollit));
  }
}
