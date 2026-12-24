import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { Configuracio } from './components/configuracio/configuracio';
import { Inici } from './components/inici/inici';
import { Taulell } from './components/taulell/taulell';
import { ConfigQuinto } from './models/quinto.model';
import { QuintosService } from './services/quintos.service';
import { TraduccioService } from './services/traduccio.service';

/**
 * Pantalles: portada → configuració → quinto obert. La pantalla surt de si hi ha
 * un quinto obert i de si s'està configurant; no cal router.
 */
@Component({
  selector: 'app-root',
  imports: [Configuracio, Inici, Taulell],
  template: `
    @if (servei.errorDesat()) {
      <p class="error-desat" role="alert">{{ ts.t('error_desat') }}</p>
    }
    @let quinto = servei.actiu();
    @if (configurant()) {
      <app-configuracio [quinto]="quinto" (acceptar)="desarConfig($event)" (cancelar)="configurant.set(false)" />
    } @else if (quinto) {
      <app-taulell [quinto]="quinto" (configurar)="configurant.set(true)" />
    } @else {
      <app-inici (comencar)="configurant.set(true)" />
    }
  `,
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly ts = inject(TraduccioService);
  protected readonly servei = inject(QuintosService);
  protected readonly configurant = signal(false);

  /** Canvia només quan es passa d'una pantalla a una altra, no a cada dada nova. */
  private readonly pantalla = computed(() => (this.configurant() ? 'configuracio' : (this.servei.actiu()?.id ?? 'inici')));

  constructor() {
    effect(() => {
      this.pantalla();
      window.scrollTo(0, 0);
    });
  }

  protected desarConfig(config: ConfigQuinto): void {
    if (this.servei.actiu()) this.servei.configurar(config);
    else this.servei.crear(config);
    this.configurant.set(false);
  }
}
