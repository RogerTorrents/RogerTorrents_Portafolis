import { Injectable, inject } from '@angular/core';
import { Quinto } from '../models/quinto.model';
import { dibuixarImatge } from '../utils/imatge.util';
import { Resum } from '../utils/repartiment.util';
import { Cella, crearXlsx, dataExcel, lletraColumna } from '../utils/xlsx.util';
import { TraduccioService } from './traduccio.service';

const TIPUS_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

/** Descàrrega dels resultats: full d'Excel o imatge amb la gràfica i la taula. */
@Injectable({ providedIn: 'root' })
export class DescarregaService {
  private readonly ts = inject(TraduccioService);

  excel(quinto: Quinto, resum: Resum): void {
    this.baixar(new Blob([this.crearFull(quinto, resum)], { type: TIPUS_XLSX }), quinto, 'xlsx');
  }

  async imatge(quinto: Quinto, resum: Resum): Promise<void> {
    this.baixar(await dibuixarImatge(quinto, resum, this.ts), quinto, 'png');
  }

  crearFull(quinto: Quinto, resum: Resum): Uint8Array<ArrayBuffer> {
    const { ts } = this;
    const capcaleres = [
      ts.t('col_partida'), ts.t('col_hora'), ts.t('col_preu'), ts.t('col_persones'), ts.t('col_total'), ts.t('col_canvi'), ts.t('col_pagat'),
      ...resum.parts.map((p) => p.nom),
    ];
    const euros = (centims: number | null): Cella => ({ valor: centims === null ? null : centims / 100, estil: 'euros' });
    const primera = 5;
    const ultima = primera + resum.files.length - 1;
    const suma = (columna: number, centims: number): Cella => {
      const lletra = lletraColumna(columna);
      return { valor: centims / 100, estil: 'eurosTotal', formula: `SUM(${lletra}${primera}:${lletra}${ultima})` };
    };
    const buidaTotal: Cella = { valor: null, estil: 'textTotal' };
    const files: Cella[][] = [
      [{ valor: `Quinto · ${quinto.nom}`, estil: 'titol' }],
      [{ valor: `${ts.data(quinto.creat)} · ${ts.partides(resum.files.length)}` }],
      [],
      capcaleres.map((valor) => ({ valor, estil: 'capcalera' })),
      ...resum.files.map((f): Cella[] => [
        { valor: f.numero },
        { valor: dataExcel(f.partida.creada), estil: 'data' },
        euros(f.partida.preu), { valor: f.resultat.persones }, euros(f.partida.total), euros(f.partida.canvi), euros(f.resultat.pagat),
        ...f.imports.map(euros),
      ]),
      [
        { valor: ts.t('total_acumulat'), estil: 'textTotal' }, buidaTotal, buidaTotal, buidaTotal, buidaTotal, buidaTotal,
        suma(6, resum.pagat),
        ...resum.totals.map((total, i) => suma(7 + i, total)),
      ],
    ];
    return crearXlsx('Quinto', files, [10, 18, ...capcaleres.slice(2).map((c) => Math.max(13, c.length + 3))]);
  }

  private baixar(blob: Blob, quinto: Quinto, extensio: string): void {
    const nom = quinto.nom
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const url = URL.createObjectURL(blob);
    const enllac = document.createElement('a');
    enllac.href = url;
    enllac.download = `quinto${nom ? `-${nom}` : ''}.${extensio}`;
    document.body.append(enllac);
    enllac.click();
    enllac.remove();
    // Safari necessita que la URL visqui una estona després del clic.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}
