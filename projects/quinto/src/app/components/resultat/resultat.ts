import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, input, output, viewChild } from '@angular/core';
import { FilaResum } from '../../utils/repartiment.util';
import { TraduccioService } from '../../services/traduccio.service';

/** Resultat de la partida acabada de calcular. */
@Component({
  selector: 'app-resultat',
  templateUrl: './resultat.html',
  styleUrl: './resultat.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Resultat implements AfterViewInit {
  protected readonly ts = inject(TraduccioService);
  readonly fila = input.required<FilaResum>();
  readonly corregir = output<void>();

  private readonly titol = viewChild.required<ElementRef<HTMLElement>>('titol');

  protected readonly detall = computed(() => {
    const { partida, resultat } = this.fila();
    const preu = this.ts.diners(partida.preu);
    if (!resultat.quadra) return '';
    return resultat.persones === 1 ? this.ts.t('una_persona', preu) : this.ts.t('n_persones', resultat.persones, preu);
  });

  ngAfterViewInit(): void {
    // El formulari desapareix: el focus passa al resultat perquè es llegeixi i es vegi.
    this.titol().nativeElement.focus({ preventScroll: true });
    this.titol().nativeElement.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }
}
