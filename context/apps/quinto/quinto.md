# Context: Quinto

## Descripció
Comptador de partides per a un quinto de Nadal. Per a cada partida s'indica el
preu del cartró i tots els diners que tenen els cobradors; l'app en resta el
canvi i reparteix el que ha pagat la gent segons uns percentatges.
Estètica del cartell "Per Nadal, Quinto a la Nau" (Esplai GER, 2026).

## Port de Desenvolupament
`http://localhost:4210` — `npm run start:quinto`

## Flux
1. **Portada** (`inici`): "Començar un quinto" + quintos desats (continuar / eliminar).
2. **Configuració** (`configuracio`): nom, preus del cartró (0,20 / 0,50 / 1 / 2 / 3 /
   5 € + personalitzats), canvi total dels cobradors i repartiment (per defecte
   Entitat 20, Pot 10, Premi 70; 1–5 parts, noms editables, han de sumar 100 %).
3. **Taulell** (`taulell`): iniciar partida → preu + total recollit → Calcular →
   resultat, i s'afegeix a la taula (modificar / eliminar / descarregar). A la
   pantalla no hi ha gràfica (l'usuari la va fer treure): només surt a la imatge.

## Regles de càlcul (no trencar)
- **Tot en cèntims enters** (`Centims`) i percentatges en centèsimes (20 % = 2000).
  Mai decimals de coma flotant.
- `pagat = total − canvi`. `repartir()` usa el mètode del residu més gran: la suma
  de les parts és **sempre** exactament el que s'ha pagat.
- Cada `Partida` guarda una còpia del canvi i del repartiment d'aquell moment.
  Canviar la configuració **només afecta les partides noves**.
- Els imports no es desen: surten de `calcular()` / `resumir()`, l'única font per a
  la taula, la gràfica, l'Excel i la imatge.
- `persones` = pagat ÷ preu (un cartró per persona); amb «≈» si no quadra. No se'n fa
  total: a cada partida juga la mateixa gent.
- Si `pagat` no és múltiple del preu, s'avisa però no es bloqueja.
- El número de partida és la posició: en eliminar-ne una, les següents es renumeren.

## Persistència
`localStorage['quinto.dades.v1']`, escrit a cada canvi (també la partida a mig
omplir, `esborrany`). En llegir es valida; el que no sigui vàlid s'ignora i se'n
desa una còpia a `quinto.dades.malmeses`. Si canvia el format, cal migrar o pujar
la versió de la clau. Res surt del dispositiu (textos a `legal.data.ts` del Shell).

En obrir un quinto es demana `navigator.storage.persist()`. No caduca, però Safari pot
esborrar-ho si passen 7 dies d'ús del navegador sense entrar a l'app.

Sense internet es desa igual. En iniciar una partida (`ConnexioService`) es comprova la
connexió i s'avisa: el perill és tancar o recarregar, perquè no hi ha service worker i
la pàgina no es podria tornar a obrir.

## Descàrregues
- `utils/xlsx.util.ts`: generador propi d'.xlsx (ZIP sense comprimir), sense llibreries.
- `utils/imatge.util.ts`: PNG amb canvas: dades destacades, taula, gent a
  cada partida (color = preu, de clar a fosc) i comparació entre preus. Les
  xifres surten de `utils/public.util.ts`; sempre mitjanes, mai suma de persones.

## Disseny
- Groc `#efd66f`, vermell `#ae2823`, tinta `#1a1c12`, panells `#fffdf4` i franja
  blanca. Tema clar únicament.
- Rètol QUINTO, lloro, boles i estrelles extrets del cartell (`public/cartell/`).
- Lloro animat (`lloro-animat`), a la portada i, en petit, posat a la vora del panell dins de cada quinto: 8 fotogrames dibuixats per l'usuari a
  `public/lloro/` (560 px, alineats entre ells). Parpelleja, mira i riu; en tocar-lo
  fa un saltet i diu una frase (`VeuLloroService`: fitxers a `lloro/veus/`, llista a
  `FRASES`, en ordre de bombo: totes abans de repetir); quiet amb
  `prefers-reduced-motion`. La imatge descarregada usa `lloro/obert.webp`.
- Boles de la portada (`boles`): en tocar-ne una cau i desapareix fins que es torna a
  entrar a la portada. Estrelles (`estrelles`): en tocar-les
  fan una volta. Sons a `public/sons/` (`SonsService`); no usar Web Audio: al mòbil de
  l'usuari no sonava fins que havia sonat un àudio normal.
- Caveat Brush (títols) + Instrument Sans (cos i xifres).
- Colors de les parts `--part-0..4` (validats per a daltonisme): van lligats a la
  part (`Part.color`), mai a la posició.
- La taula es converteix en fitxes amb `@container` (< 820 px).

## Regles de Desenvolupament
- Llegir `context/os-shell/angular-rules.md`. Codi i comentaris en **Català**, sense `any`.
- Textos només via `TraduccioService` (`ClauText` obliga a tenir CA/ES/EN).
- Idioma sincronitzat amb el Shell via `postMessage` (cap selector propi).
