import { Component, inject, computed } from '@angular/core';
import { TraduccioService } from '../../services/traduccio.service';
import { JocService } from '../../services/joc.service';

@Component({
  selector: 'app-debat',
  standalone: true,
  templateUrl: './debat.html',
  styleUrl: './debat.css',
})
export class Debat {
  readonly joc = inject(JocService);
  readonly ts = inject(TraduccioService);

  readonly dadesRonda = computed(() => this.joc.obtenirDadesRonda());
  readonly jugadors = computed(() => this.joc.estatPartida()?.jugadors ?? []);
  /** Índex del jugador que comença (per destacar-lo encara que el nom es repeteixi). */
  readonly indexInicial = computed(() => this.joc.estatPartida()?.jugadorInicial ?? null);
  readonly jugadorInicial = computed(() => {
    const index = this.indexInicial();
    return index === null ? '' : (this.jugadors()[index]?.nom ?? '');
  });
}
