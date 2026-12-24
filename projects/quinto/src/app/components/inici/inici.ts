import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { Quinto } from '../../models/quinto.model';
import { QuintosService } from '../../services/quintos.service';
import { TraduccioService } from '../../services/traduccio.service';
import { Boles } from '../boles/boles';
import { Dialeg } from '../dialeg/dialeg';
import { Estrelles } from '../estrelles/estrelles';
import { LloroAnimat } from '../lloro-animat/lloro-animat';

/** Portada: el cartell, el botó per començar i els quintos desats al dispositiu. */
@Component({
  selector: 'app-inici',
  imports: [Boles, Dialeg, Estrelles, LloroAnimat],
  templateUrl: './inici.html',
  styleUrl: './inici.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Inici {
  protected readonly ts = inject(TraduccioService);
  protected readonly servei = inject(QuintosService);
  readonly comencar = output<void>();

  protected readonly perEliminar = signal<Quinto | null>(null);

  protected eliminar(id: string): void {
    this.servei.eliminar(id);
    this.perEliminar.set(null);
  }
}
