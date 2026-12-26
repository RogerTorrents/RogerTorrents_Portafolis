import { TestBed } from '@angular/core/testing';
import { ConnexioService } from './connexio.service';

describe('ConnexioService', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('detecta un wifi sense internet i quan torna', async () => {
    const peticio = vi.fn().mockRejectedValueOnce(new TypeError('Failed to fetch')).mockResolvedValue(new Response());
    vi.stubGlobal('fetch', peticio);
    const connexio = TestBed.inject(ConnexioService);
    expect(connexio.senseConnexio()).toBe(false);
    await connexio.comprovar();
    expect(connexio.senseConnexio()).toBe(true);
    await connexio.comprovar();
    expect(connexio.senseConnexio()).toBe(false);
  });

  it('avisa a l’instant quan el dispositiu perd la xarxa', () => {
    const connexio = TestBed.inject(ConnexioService);
    window.dispatchEvent(new Event('offline'));
    expect(connexio.senseConnexio()).toBe(true);
  });
});
