import { Injectable } from '@angular/core';

/** So de les boles: un xiulet que baixa i un «cling» quan arriben a baix. Es genera, no hi ha cap fitxer. */
@Injectable({ providedIn: 'root' })
export class SoBolaService {
  private context: AudioContext | null = null;

  /** `to` canvia l'altura (1 = normal); `durada` és la de la caiguda, en mil·lisegons. */
  caure(to: number, durada: number): void {
    if (typeof AudioContext === 'undefined') return;
    // Es crea amb el primer toc: abans, els navegadors no deixen sonar res.
    this.context ??= new AudioContext();
    const ctx = this.context;
    if (ctx.state !== 'running') ctx.resume().catch(() => undefined);
    const inici = ctx.currentTime + 0.01;
    const final = inici + durada / 1000;
    this.nota(ctx, 950 * to, 260 * to, inici, final, 0.07);
    // Dos harmònics no enters sonen a vidre.
    this.nota(ctx, 1750 * to, 1750 * to, final - 0.04, final + 0.4, 0.09);
    this.nota(ctx, 4100 * to, 4100 * to, final - 0.04, final + 0.2, 0.04);
  }

  private nota(ctx: AudioContext, de: number, fins: number, inici: number, final: number, volum: number): void {
    const oscillador = ctx.createOscillator();
    const guany = ctx.createGain();
    oscillador.frequency.setValueAtTime(de, inici);
    oscillador.frequency.exponentialRampToValueAtTime(fins, final);
    guany.gain.setValueAtTime(0.0001, inici);
    guany.gain.exponentialRampToValueAtTime(volum, inici + 0.015);
    guany.gain.exponentialRampToValueAtTime(0.0001, final);
    oscillador.connect(guany).connect(ctx.destination);
    oscillador.start(inici);
    oscillador.stop(final);
  }
}
