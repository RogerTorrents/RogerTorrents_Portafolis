import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { Partida, Quinto } from '../../models/quinto.model';
import { ConnexioService } from '../../services/connexio.service';
import { QuintosService } from '../../services/quintos.service';
import { TraduccioService } from '../../services/traduccio.service';
import { resumir } from '../../utils/repartiment.util';
import { Dialeg } from '../dialeg/dialeg';
import { EditarPartida } from '../editar-partida/editar-partida';
import { LloroAnimat } from '../lloro-animat/lloro-animat';
import { MenuDescarrega } from '../menu-descarrega/menu-descarrega';
import { PartidaNova } from '../partida-nova/partida-nova';
import { Resultat } from '../resultat/resultat';
import { Taula } from '../taula/taula';

/** Pantalla d'un quinto en marxa: la partida actual i els resultats acumulats. */
@Component({
  selector: 'app-taulell',
  imports: [Dialeg, EditarPartida, LloroAnimat, MenuDescarrega, PartidaNova, Resultat, Taula],
  templateUrl: './taulell.html',
  styleUrl: './taulell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Taulell {
  protected readonly ts = inject(TraduccioService);
  protected readonly servei = inject(QuintosService);
  protected readonly connexio = inject(ConnexioService);

  readonly quinto = input.required<Quinto>();
  readonly configurar = output<void>();

  protected readonly resum = computed(() => resumir(this.quinto()));

  private readonly ultimaId = signal<string | null>(null);
  private readonly editantId = signal<string | null>(null);
  private readonly eliminantId = signal<string | null>(null);

  // Es guarda l'id i no la fila: si la partida canvia o desapareix, la vista ho segueix.
  protected readonly ultima = computed(() => this.trobar(this.ultimaId()));
  protected readonly editant = computed(() => this.trobar(this.editantId()));
  protected readonly eliminant = computed(() => this.trobar(this.eliminantId()));

  protected iniciar(): void {
    this.ultimaId.set(null);
    this.servei.iniciarPartida();
    void this.connexio.comprovar();
  }

  protected mostrarResultat(id: string): void {
    this.ultimaId.set(id);
  }

  protected editar(id: string | null): void {
    this.editantId.set(id);
  }

  protected demanarEliminar(id: string | null): void {
    this.eliminantId.set(id);
  }

  protected desarEdicio(id: string, canvis: Pick<Partida, 'preu' | 'total' | 'canvi'>): void {
    this.servei.modificarPartida(id, canvis);
    this.editantId.set(null);
  }

  protected eliminar(id: string): void {
    this.servei.eliminarPartida(id);
    this.eliminantId.set(null);
  }

  private trobar(id: string | null) {
    return this.resum().files.find((f) => f.partida.id === id) ?? null;
  }
}
