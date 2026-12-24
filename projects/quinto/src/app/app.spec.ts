import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let html: HTMLElement;

  const clic = async (text: string, dins: ParentNode = html): Promise<void> => {
    const boto = [...dins.querySelectorAll('button')].find((b) => (b.textContent + (b.getAttribute('aria-label') ?? '')).includes(text));
    if (!boto) throw new Error(`No hi ha cap botó «${text}»`);
    boto.click();
    await fixture.whenStable();
  };
  const escriure = async (selector: string, valor: string): Promise<void> => {
    const camp = html.querySelector<HTMLInputElement>(selector)!;
    camp.value = valor;
    camp.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  };
  const net = (selector: string): string => (html.querySelector(selector)?.textContent ?? '').replace(/\s+/g, ' ');

  beforeEach(async () => {
    localStorage.clear();
    // jsdom no implementa el desplaçament.
    window.scrollTo = () => undefined;
    Element.prototype.scrollIntoView = () => undefined;
    vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
    vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue();
    fixture = TestBed.createComponent(App);
    html = fixture.nativeElement as HTMLElement;
    await fixture.whenStable();
  });

  it('en tocar el lloro sona', async () => {
    await clic('Fes parlar el lloro');
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
  });

  it('no deixa iniciar amb el formulari incomplet', async () => {
    await clic('Començar');
    await clic('Iniciar');
    expect(html.querySelectorAll('.error').length).toBe(3);
    expect(html.querySelector('app-taulell')).toBeNull();
  });

  it('fa tot el recorregut: crear, calcular, modificar i eliminar', async () => {
    await clic('Començar');
    await escriure('#nom', 'Divendres 25');
    await clic('0,50');
    await escriure('#preu-nou', '1,50');
    await clic('Afegir', html.querySelector('.altre')!);
    await escriure('#canvi', '50');
    await clic('Iniciar');

    await clic('Iniciar partida 1');
    expect(html.querySelectorAll('app-selector-preu button').length).toBe(2);
    await clic('0,50');
    await escriure('#total', '112,50');
    await clic('Calcular');
    expect(net('app-resultat .xifra')).toContain('62,50 €');
    expect(net('app-resultat dl')).toContain('43,75 €');
    expect(html.querySelectorAll('app-taula tbody tr').length).toBe(1);
    expect(net('app-taula tbody td:nth-of-type(2)')).toBe('125');

    await clic('Modificar la partida 1');
    await escriure('#editar-total', '150');
    await clic('Desar', html.querySelector('app-dialeg')!);
    expect(net('app-resultat .xifra')).toContain('100,00 €');
    expect(net('app-taula tfoot')).toContain('70,00 €');

    await clic('Eliminar la partida 1');
    await clic('Eliminar', html.querySelector('app-dialeg')!);
    expect(html.querySelector('app-taula')).toBeNull();
  });
});
