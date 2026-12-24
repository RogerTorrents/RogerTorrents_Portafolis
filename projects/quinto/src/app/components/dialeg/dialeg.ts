import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, input, output, viewChild } from '@angular/core';

/** Finestra modal nativa: Esc, clic a fora i el focus els gestiona el navegador. */
@Component({
  selector: 'app-dialeg',
  template: `
    <dialog #dialeg aria-labelledby="titol-dialeg" (cancel)="enCancelar($event)" (mousedown)="enPremer($event)">
      <div class="contingut">
        <h2 id="titol-dialeg">{{ titol() }}</h2>
        <ng-content />
      </div>
    </dialog>
  `,
  styleUrl: './dialeg.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dialeg implements AfterViewInit {
  readonly titol = input.required<string>();
  readonly tancar = output<void>();
  private readonly dialeg = viewChild.required<ElementRef<HTMLDialogElement>>('dialeg');

  ngAfterViewInit(): void {
    const element = this.dialeg().nativeElement;
    // jsdom (tests) no implementa showModal.
    if (typeof element.showModal === 'function') element.showModal();
    else element.setAttribute('open', '');
  }

  protected enCancelar(ev: Event): void {
    ev.preventDefault();
    this.tancar.emit();
  }

  protected enPremer(ev: MouseEvent): void {
    if (ev.target === this.dialeg().nativeElement) this.tancar.emit();
  }
}
