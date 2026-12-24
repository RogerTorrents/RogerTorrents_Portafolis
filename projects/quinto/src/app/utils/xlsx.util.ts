/**
 * Generador mínim de fitxers .xlsx (un ZIP sense comprimir amb XML a dins).
 * Evita afegir una llibreria de centenars de kB per a una sola taula.
 */
export type EstilCella = 'normal' | 'titol' | 'capcalera' | 'euros' | 'eurosTotal' | 'textTotal' | 'data';

export interface Cella {
  readonly valor: string | number | null;
  readonly estil?: EstilCella;
  /** Fórmula sense el `=`; `valor` és el resultat ja calculat. */
  readonly formula?: string;
}

const ESTILS: Readonly<Record<EstilCella, number>> = {
  normal: 0, titol: 1, capcalera: 2, euros: 3, eurosTotal: 4, textTotal: 5, data: 6,
};

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const NS_REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const NS_PAQ = 'http://schemas.openxmlformats.org/package/2006';
const TIPUS = 'application/vnd.openxmlformats-officedocument.spreadsheetml';

function escapar(text: string): string {
  return text
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Lletra de columna: 0 → A, 25 → Z, 26 → AA. */
export function lletraColumna(index: number): string {
  let lletres = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) lletres = String.fromCharCode(65 + ((n - 1) % 26)) + lletres;
  return lletres;
}

/** Data com la guarda Excel: dies des del 30/12/1899 en hora local. */
export function dataExcel(ms: number): number {
  return (ms - new Date(ms).getTimezoneOffset() * 60_000) / 86_400_000 + 25_569;
}

function xmlCella(cella: Cella, ref: string): string {
  const atributs = `r="${ref}" s="${ESTILS[cella.estil ?? 'normal']}"`;
  if (cella.valor === null) return `<c ${atributs}/>`;
  if (typeof cella.valor === 'string') return `<c ${atributs} t="inlineStr"><is><t xml:space="preserve">${escapar(cella.valor)}</t></is></c>`;
  return `<c ${atributs}>${cella.formula ? `<f>${escapar(cella.formula)}</f>` : ''}<v>${cella.valor}</v></c>`;
}

const FULL_ESTILS = `${XML}<styleSheet xmlns="${NS}"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00\\ &quot;€&quot;"/></numFmts>
<fonts count="4"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="18"/><color rgb="FFAE2823"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFAE2823"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEFD66F"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="3" fillId="3" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="3" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="22" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

/** Crea el contingut d'un .xlsx amb un sol full. */
export function crearXlsx(nomFull: string, files: readonly (readonly Cella[])[], amplades: readonly number[]): Uint8Array<ArrayBuffer> {
  const cols = amplades.map((a, i) => `<col min="${i + 1}" max="${i + 1}" width="${a}" customWidth="1"/>`).join('');
  const dades = files
    .map((fila, f) => `<row r="${f + 1}">${fila.map((c, i) => xmlCella(c, `${lletraColumna(i)}${f + 1}`)).join('')}</row>`)
    .join('');
  const nom = escapar(nomFull.replace(/[[\]:*?/\\']/g, ' ').slice(0, 31).trim() || 'Quinto');
  return crearZip([
    ['[Content_Types].xml', `${XML}<Types xmlns="${NS_PAQ}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${TIPUS}.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${TIPUS}.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${TIPUS}.styles+xml"/></Types>`],
    ['_rels/.rels', `${XML}<Relationships xmlns="${NS_PAQ}/relationships"><Relationship Id="rId1" Type="${NS_REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${XML}<workbook xmlns="${NS}" xmlns:r="${NS_REL}"><sheets><sheet name="${nom}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${XML}<Relationships xmlns="${NS_PAQ}/relationships"><Relationship Id="rId1" Type="${NS_REL}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS_REL}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', FULL_ESTILS],
    ['xl/worksheets/sheet1.xml', `${XML}<worksheet xmlns="${NS}"><cols>${cols}</cols><sheetData>${dades}</sheetData></worksheet>`],
  ]);
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/** ZIP amb els fitxers sense comprimir (mètode 0). */
function crearZip(fitxers: readonly (readonly [string, string])[]): Uint8Array<ArrayBuffer> {
  const codificador = new TextEncoder();
  const locals: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let posicio = 0;
  for (const [nom, text] of fitxers) {
    const nomBytes = codificador.encode(nom);
    const contingut = codificador.encode(text);
    // Camps comuns de les dues capçaleres: versió 2.0, noms UTF-8, 1/1/1980.
    const comuns = new DataView(new ArrayBuffer(26));
    comuns.setUint16(0, 20, true);
    comuns.setUint16(2, 0x0800, true);
    comuns.setUint16(8, 0x0021, true);
    comuns.setUint32(10, crc32(contingut), true);
    comuns.setUint32(14, contingut.length, true);
    comuns.setUint32(18, contingut.length, true);
    comuns.setUint16(22, nomBytes.length, true);
    const campsComuns = new Uint8Array(comuns.buffer);

    const entrada = new Uint8Array(46);
    entrada.set([0x50, 0x4b, 0x01, 0x02, 20, 0]);
    entrada.set(campsComuns, 6);
    new DataView(entrada.buffer).setUint32(42, posicio, true);
    central.push(entrada, nomBytes);

    const blocs = [new Uint8Array([0x50, 0x4b, 0x03, 0x04]), campsComuns, nomBytes, contingut];
    locals.push(...blocs);
    posicio += blocs.reduce((s, b) => s + b.length, 0);
  }
  const midaCentral = central.reduce((s, b) => s + b.length, 0);
  const final = new DataView(new ArrayBuffer(22));
  final.setUint32(0, 0x06054b50, true);
  final.setUint16(8, fitxers.length, true);
  final.setUint16(10, fitxers.length, true);
  final.setUint32(12, midaCentral, true);
  final.setUint32(16, posicio, true);

  const zip = new Uint8Array(posicio + midaCentral + 22);
  let cursor = 0;
  for (const bloc of [...locals, ...central, new Uint8Array(final.buffer)]) {
    zip.set(bloc, cursor);
    cursor += bloc.length;
  }
  return zip;
}
