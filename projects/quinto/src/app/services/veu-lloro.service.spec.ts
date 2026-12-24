import { TestBed } from '@angular/core/testing';
import { FRASES, VeuLloroService } from './veu-lloro.service';

it('diu totes les frases abans de repetir-ne cap, i mai dues seguides', () => {
  const dites: string[] = [];
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue();
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (this: HTMLMediaElement) {
    dites.push(this.src.split('/').pop()!.replace('.mp3', ''));
    return Promise.resolve();
  });
  const veu = TestBed.inject(VeuLloroService);
  for (let i = 0; i < FRASES.length * 50; i++) veu.parlar();

  for (let i = 0; i < dites.length; i += FRASES.length) {
    expect(new Set(dites.slice(i, i + FRASES.length)).size).toBe(FRASES.length);
  }
  expect(dites.some((f, i) => f === dites[i - 1])).toBe(false);
  vi.restoreAllMocks();
});
