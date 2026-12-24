import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { Centims, Partida } from '../../models/quinto.model';
import { TraduccioService } from '../../services/traduccio.service';
import { llegirDiners, textDiners } from '../../utils/diners.util';
import { calcular, errorTotal } from '../../utils/repartiment.util';
import { CampDiners } from '../camp-diners/camp-diners';
import { Dialeg } from '../dialeg/dialeg';
import { SelectorPreu } from '../selector-preu/selector-preu';

/** Corregeix el preu, el total o el canvi d'una partida, amb el resultat a la vista. */
@Component({
  selector: 'app-editar-partida',
  imports: [CampDiners, Dialeg, SelectorPreu],
  templateUrl: './editar-partida.html',
  styleUrl: './editar-partida.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditarPartida implements OnInit {
  protected readonly ts = inject(TraduccioService);
  readonly partida = input.required<Partida>();
  readonly numero = input.required<number>();
  readonly preus = input.required<readonly Centims[]>();
  readonly desar = output<Pick<Partida, 'preu' | 'total' | 'canvi'>>();
  readonly tancar = output<void>();

  protected readonly preu = signal<Centims>(0);
  protected readonly total = signal('');
  protected readonly canvi = signal('');

  /** Inclou el preu de la partida encara que ja no sigui a la configuració. */
  protected readonly opcions = computed(() => [...new Set([...this.preus(), this.partida().preu])].sort((a, b) => a - b));
  protected readonly errorCanvi = computed(() => (llegirDiners(this.canvi()) === null ? this.ts.t('err_canvi') : ''));
  protected readonly errorTotal = computed(() => {
    const canvi = llegirDiners(this.canvi()) ?? 0;
    const error = errorTotal(llegirDiners(this.total()), canvi);
    return error ? this.ts.t(error, this.ts.diners(canvi)) : '';
  });

  private readonly valors = computed(() => {
    const total = llegirDiners(this.total());
    const canvi = llegirDiners(this.canvi());
    if (total === null || canvi === null || errorTotal(total, canvi)) return null;
    return { preu: this.preu(), total, canvi };
  });
  protected readonly resultat = computed(() => {
    const valors = this.valors();
    return valors && calcular({ ...valors, parts: this.partida().parts });
  });

  ngOnInit(): void {
    const p = this.partida();
    this.preu.set(p.preu);
    this.total.set(textDiners(p.total, this.ts.idioma()));
    this.canvi.set(textDiners(p.canvi, this.ts.idioma()));
  }

  protected enviar(ev: Event): void {
    ev.preventDefault();
    const valors = this.valors();
    if (valors) this.desar.emit(valors);
  }
}
