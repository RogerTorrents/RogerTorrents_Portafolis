import { Component, inject, input, output, signal, computed } from '@angular/core';
import { JugadorPartida } from '../../services/joc.service';
import { TraduccioService } from '../../services/traduccio.service';

@Component({
  selector: 'app-popup-rol',
  standalone: true,
  templateUrl: './popup-rol.html',
  styleUrl: './popup-rol.css',
})
export class PopupRol {
  readonly ts = inject(TraduccioService);

  readonly jugador = input.required<JugadorPartida>();
  readonly potCanviar = input<boolean>(false);
  readonly canvisRestants = input<number>(0);
  readonly tancar = output<void>();
  readonly canviarParaulaClick = output<void>();

  readonly revelat = signal(false);

  readonly esImpostorAmbPista = computed(() =>
    this.jugador().rol === 'impostor' && this.jugador().paraula !== 'IMPOSTOR'
  );

  revelar(): void {
    this.revelat.set(true);
  }

  onTancar(): void {
    this.tancar.emit();
  }

  onCanviar(): void {
    this.canviarParaulaClick.emit();
  }
}
