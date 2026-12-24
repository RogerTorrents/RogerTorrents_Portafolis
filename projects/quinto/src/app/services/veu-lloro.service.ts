import { Injectable } from '@angular/core';

/** Frases del lloro: fitxers de `public/lloro/veus/`. Per afegir-ne una, desa-la allà i posa-la aquí. */
export const FRASES = [
  'dos-estaladetes',
  'en-trempen-uns-quants',
  'ha-sortit-la-ultima',
  'la-9',
  'quac-quac',
  'que-tornin-dema-a-la-nit',
  'quina-pudor',
  'te-la-busco',
  'una-cadireta',
  'una-dotzena',
] as const;

/** Durada que se suposa si l'àudio encara no s'ha carregat. */
const DURADA_PER_DEFECTE = 1300;

/**
 * Veu del lloro. Les frases surten com les boles d'un bombo: totes abans de
 * repetir-ne cap. És un servei únic perquè l'ordre continuï entre pantalles.
 */
@Injectable({ providedIn: 'root' })
export class VeuLloroService {
  private bombo: string[] = [];
  private ultima = '';
  private sonant: HTMLAudioElement | null = null;
  /** La frase següent es prepara abans del toc perquè soni a l'instant. */
  private seguent: HTMLAudioElement | null = null;

  preparar(): void {
    if (this.seguent) return;
    this.seguent = new Audio(`lloro/veus/${this.treureFrase()}.mp3`);
    this.seguent.preload = 'auto';
  }

  /** Diu una frase nova (talla l'anterior) i retorna quants mil·lisegons dura. */
  parlar(): number {
    this.callar();
    this.preparar();
    const audio = this.seguent!;
    this.seguent = null;
    this.sonant = audio;
    // Si el navegador bloqueja el so, no passa res: el lloro es mou igualment.
    audio.play()?.catch(() => undefined);
    this.preparar();
    return Number.isFinite(audio.duration) ? audio.duration * 1000 : DURADA_PER_DEFECTE;
  }

  callar(): void {
    this.sonant?.pause();
    this.sonant = null;
  }

  private treureFrase(): string {
    if (!this.bombo.length) {
      // En tornar a omplir el bombo, la primera no pot ser l'última que ha sonat.
      this.bombo = FRASES.filter((f) => f !== this.ultima);
      const primera = this.bombo.splice(Math.floor(Math.random() * this.bombo.length), 1)[0];
      if (this.ultima) this.bombo.push(this.ultima);
      return (this.ultima = primera);
    }
    return (this.ultima = this.bombo.splice(Math.floor(Math.random() * this.bombo.length), 1)[0]);
  }
}
