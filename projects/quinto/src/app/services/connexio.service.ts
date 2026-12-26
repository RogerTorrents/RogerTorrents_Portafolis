import { Injectable, effect, signal } from '@angular/core';

const ESPERA_MAXIMA = 5000;
const REINTENT = 10_000;

/**
 * Sap si hi ha internet de veritat. `navigator.onLine` només diu si hi ha una
 * xarxa: amb un wifi que no té sortida, continua dient que sí.
 */
@Injectable({ providedIn: 'root' })
export class ConnexioService {
  readonly senseConnexio = signal(!navigator.onLine);

  constructor() {
    window.addEventListener('offline', () => this.senseConnexio.set(true));
    window.addEventListener('online', () => void this.comprovar());
    // Mentre no n'hi ha, es torna a mirar: un wifi que es recupera no sempre avisa.
    effect((netejar) => {
      if (!this.senseConnexio()) return;
      const interval = setInterval(() => void this.comprovar(), REINTENT);
      netejar(() => clearInterval(interval));
    });
  }

  /** Demana una resposta mínima al mateix servidor de l'app; qualsevol resposta val. */
  async comprovar(): Promise<void> {
    try {
      await fetch('/', { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout(ESPERA_MAXIMA) });
      this.senseConnexio.set(false);
    } catch {
      this.senseConnexio.set(true);
    }
  }
}
