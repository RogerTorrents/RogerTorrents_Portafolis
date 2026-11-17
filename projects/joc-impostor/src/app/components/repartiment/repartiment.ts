import { Component, inject, signal, computed } from '@angular/core';
import { TraduccioService } from '../../services/traduccio.service';
import { JocService, JugadorPartida } from '../../services/joc.service';
import { PopupRol } from '../popup-rol/popup-rol';

@Component({
  selector: 'app-repartiment',
  standalone: true,
  imports: [PopupRol],
  templateUrl: './repartiment.html',
  styleUrl: './repartiment.css',
})
export class Repartiment {
  readonly joc = inject(JocService);
  readonly ts = inject(TraduccioService);

  /** Per índex, no per nom: dos jugadors poden dir-se igual. */
  readonly jugadorActiuIndex = signal<number | null>(null);

  // Computed per actualitzar-se automàticament quan canvia la paraula al servei
  readonly jugadorActiu = computed<JugadorPartida | null>(() => {
    const index = this.jugadorActiuIndex();
    if (index === null) return null;
    return this.joc.estatPartida()?.jugadors[index] ?? null;
  });

  readonly jugadors = computed(() => this.joc.estatPartida()?.jugadors ?? []);
  readonly haVistos = computed(() => this.jugadors().filter(j => j.haVist).length);
  readonly total = computed(() => this.jugadors().length);
  readonly totHanVist = computed(() =>
    this.jugadors().length > 0 && this.jugadors().every(j => j.haVist)
  );
  readonly potCanviarActual = computed(() => {
    const j = this.jugadorActiu();
    return j ? this.joc.potCanviarParaula(j) : false;
  });
  readonly canvisRestantsActuals = computed(() => this.joc.canvisRestantsActuals());

  obrirPopup(index: number): void {
    if (!this.jugadors()[index]?.haVist) {
      this.jugadorActiuIndex.set(index);
    }
  }

  tancarPopup(): void {
    const index = this.jugadorActiuIndex();
    if (index !== null) {
      this.joc.marcarHaVist(index);
    }
    this.jugadorActiuIndex.set(null);
  }

  onCanviarParaula(): void {
    this.joc.canviarParaula();
    // El popup NO es tanca — jugadorActiu s'actualitza sol via computed
  }
}
