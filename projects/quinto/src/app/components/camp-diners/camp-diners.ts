import { ChangeDetectionStrategy, Component, ElementRef, input, output, viewChild } from '@angular/core';

/** Camp per escriure un import en euros, amb ajuda i error associats. */
@Component({
  selector: 'app-camp-diners',
  templateUrl: './camp-diners.html',
  styleUrl: './camp-diners.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CampDiners {
  readonly idCamp = input.required<string>();
  readonly etiqueta = input.required<string>();
  readonly valor = input.required<string>();
  readonly ajuda = input<string>('');
  readonly error = input<string>('');
  readonly gran = input(false);
  readonly valorCanviat = output<string>();

  private readonly camp = viewChild.required<ElementRef<HTMLInputElement>>('camp');

  enfocar(): void {
    this.camp().nativeElement.focus();
  }

  /** Buida el camp encara que Angular no hagi arribat a pintar l'últim valor escrit. */
  buidar(): void {
    this.camp().nativeElement.value = '';
  }

  protected escriure(ev: Event): void {
    this.valorCanviat.emit((ev.target as HTMLInputElement).value);
  }
}
