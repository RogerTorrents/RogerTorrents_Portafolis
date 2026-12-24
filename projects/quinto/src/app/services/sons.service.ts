import { Injectable } from '@angular/core';

export type So = 'bola-or' | 'bola-neu' | 'bola-ratlles' | 'estrella-1' | 'estrella-2' | 'estrella-3';

/**
 * Sons curts de la portada (`public/sons/`). Són fitxers i no Web Audio a posta:
 * alguns mòbils silencien Web Audio fins que ha sonat un àudio normal.
 */
@Injectable({ providedIn: 'root' })
export class SonsService {
  private readonly audios = new Map<So, HTMLAudioElement>();

  /** Es carreguen abans del toc perquè sonin a l'instant. */
  preparar(...sons: readonly So[]): void {
    for (const so of sons) this.audio(so);
  }

  sonar(so: So): void {
    const audio = this.audio(so);
    audio.currentTime = 0;
    // Si el navegador bloqueja el so, no passa res: el moviment es fa igualment.
    audio.play()?.catch(() => undefined);
  }

  private audio(so: So): HTMLAudioElement {
    let audio = this.audios.get(so);
    if (!audio) {
      audio = new Audio(`sons/${so}.mp3`);
      audio.preload = 'auto';
      this.audios.set(so, audio);
    }
    return audio;
  }
}
