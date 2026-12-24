import { ChangeDetectionStrategy, Component, ElementRef, inject, input, signal } from '@angular/core';
import { Quinto } from '../../models/quinto.model';
import { DescarregaService } from '../../services/descarrega.service';
import { TraduccioService } from '../../services/traduccio.service';
import { Resum } from '../../utils/repartiment.util';

/** Botó de descarregar amb les dues opcions: Excel o imatge. */
@Component({
  selector: 'app-menu-descarrega',
  templateUrl: './menu-descarrega.html',
  styleUrl: './menu-descarrega.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:click)': 'clicFora($event)',
    '(document:keydown.escape)': 'obert.set(false)',
  },
})
export class MenuDescarrega {
  protected readonly ts = inject(TraduccioService);
  private readonly descarrega = inject(DescarregaService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly quinto = input.required<Quinto>();
  readonly resum = input.required<Resum>();

  protected readonly obert = signal(false);
  protected readonly error = signal(false);

  protected async baixar(format: 'excel' | 'imatge'): Promise<void> {
    this.obert.set(false);
    this.error.set(false);
    try {
      if (format === 'excel') this.descarrega.excel(this.quinto(), this.resum());
      else await this.descarrega.imatge(this.quinto(), this.resum());
    } catch (err) {
      console.error('Error creant la descàrrega', err);
      this.error.set(true);
    }
  }

  protected clicFora(ev: Event): void {
    if (!this.element.nativeElement.contains(ev.target as Node)) this.obert.set(false);
  }
}
