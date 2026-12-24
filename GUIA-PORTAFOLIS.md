# 📘 Guia del portafolis — rogertorrents.com

> Com funciona tot el portafolis (part 1) i com està desplegat i mantingut (part 2).
> Última revisió: 26/10/2026.

## Índex

**Part 1 — Funcionament de l'aplicació**
1. [Visió general](#1-visió-general)
2. [Mapa de peces](#2-mapa-de-peces)
3. [El Shell (l'escriptori)](#3-el-shell-lescriptori)
4. [Les 8 micro-apps](#4-les-8-micro-apps)
5. [Els 4 backends](#5-els-4-backends)
6. [Bases de dades](#6-bases-de-dades)
7. [Comptes d'usuari i sessions](#7-comptes-dusuari-i-sessions)
8. [Comunicació entre peces](#8-comunicació-entre-peces)
9. [Dades guardades al navegador](#9-dades-guardades-al-navegador)
10. [Seguretat](#10-seguretat)
11. [Mapa de la documentació (.md)](#11-mapa-de-la-documentació-md)
12. [Treballar en local](#12-treballar-en-local)

**Part 2 — Desplegament i manteniment**
13. [Esquema de producció](#13-esquema-de-producció)
14. [Serveis externs i què fa cadascun](#14-serveis-externs-i-què-fa-cadascun)
15. [URLs i ports](#15-urls-i-ports)
16. [Cloudflare](#16-cloudflare)
17. [Railway](#17-railway)
18. [Piensa Solutions](#18-piensa-solutions)
19. [Com publicar canvis](#19-com-publicar-canvis)
20. [Veure els usuaris i les dades](#20-veure-els-usuaris-i-les-dades)
21. [Estadístiques de visites](#21-estadístiques-de-visites)
22. [Rendiment i salut](#22-rendiment-i-salut)
23. [Problemes coneguts i solucions](#23-problemes-coneguts-i-solucions)
24. [Pendents](#24-pendents)

---

# PART 1 — FUNCIONAMENT DE L'APLICACIÓ

## 1. Visió general

El portafolis simula un **ordinador amb Windows dins del navegador**. Hi ha una pantalla de bloqueig, un escriptori amb icones, una barra de tasques i finestres que es poden moure. Cada finestra és una **aplicació independent**, amb el seu propi domini, carregada dins d'un `<iframe>`.

| Concepte | Com està fet |
|---|---|
| Frontend | **1 monorepo Angular 22** amb 9 projectes: el Shell i 8 apps |
| Backend | **4 APIs** independents: 3 en NestJS i 1 en Express |
| Bases de dades | **3**: 2 PostgreSQL i 1 MongoDB |
| Idiomes | Català, castellà i anglès, controlats des del Shell |
| Allotjament | Webs a **Cloudflare Pages**, APIs i BDs a **Railway** |
| Domini | `rogertorrents.com`, registrat a **Piensa Solutions** |

### Repositoris

| Repo | Ruta local | Contingut |
|---|---|---|
| `RogerTorrents/RogerTorrents_Portafolis` | `C:\portafolis\front\RogerTorrents-portafolis` | El Shell i les 8 apps (Angular) |
| `RogerTorrents/back` | `C:\portafolis\back` | `som-hi-api`, `truc-api` i l'API de l'Impostor |
| `geoexplorer-api` (repo propi) | `C:\portafolis\back\geo-explorer\geoexplorer-api` | L'API del GeoExplorer, amb els comptes d'usuari |

---

## 2. Mapa de peces

```
                         ┌───────────────────────────────┐
                         │  SHELL  rogertorrents.com     │
                         │  escriptori · finestres ·     │
                         │  taskbar · idioma · legal     │
                         └───────────────┬───────────────┘
                     iframes + postMessage (idioma, obrir legal)
   ┌──────────┬───────────┬──────────────┼──────────────┬───────────┬──────────────┐
   ▼          ▼           ▼              ▼              ▼           ▼              ▼
┌────────┐┌─────────┐┌───────────┐┌─────────────┐┌──────────┐┌──────────┐┌────────────┐
│Sobre mi││Impostor ││GeoExplorer││Més que un   ││  Som-hi  ││   Truc   ││  Altres    │
│(static)││         ││           ││joc (static) ││          ││          ││ projectes  │
└────────┘└────┬────┘└─────┬─────┘└─────────────┘└──┬────┬──┘└────┬─────┘└────────────┘
               │ HTTP      │ HTTP          login ──┘    │ HTTP    │ WebSocket
               ▼           ▼            (via geo)       ▼         ▼
        ┌────────────┐┌────────────────┐        ┌────────────┐┌──────────┐
        │impostor-api││geoexplorer-api │◄─JWT──►│ som-hi-api ││ truc-api │
        │  Express   ││    NestJS      │secret  │   NestJS   ││ NestJS + │
        └─────┬──────┘└──┬──────────┬──┘compart.└─────┬──────┘│Socket.IO │
              ▼          ▼          ▼                 ▼       └────┬─────┘
          ┌──────┐ ┌──────────┐┌─────────┐     ┌────────────┐  (memòria,
          │ Groq │ │PostgresGeo││MongoGeo │     │PostgresSomhi│  sense BD)
          │ (IA) │ │ usuaris  ││POIs,llocs│    │plans, entr. │
          └──────┘ └──────────┘└─────────┘     └────────────┘
```

**Apps sense backend:** Sobre mi, Més que un joc i Altres projectes. Totes les seves dades són dins del codi.

---

## 3. El Shell (l'escriptori)

📁 `src/` · 💻 local `:4200` · 🌐 `rogertorrents.com`

### Pantalles i elements

| Element | Component | Què fa |
|---|---|---|
| 🔒 Pantalla de bloqueig | `lock-screen` | Hora, data i fons. Desapareix amb una tecla, un clic o lliscant amunt |
| 🖥️ Escriptori | `desktop` | Icones de les apps. Doble clic a l'escriptori, un toc al mòbil |
| 🪟 Finestres | `window-wrapper` | Moure, redimensionar, minimitzar, maximitzar i encaixar a mitja pantalla |
| ▬ Barra de tasques | `taskbar` | Apps obertes, selector d'idioma, volum, hora i engranatge del text legal |
| 🎨 Fons de pantalla | `fons-depantalla`, `voronoi-fons` | Fons Voronoi animat i finestra per personalitzar-lo |
| ⚖️ Legal | `legal` | Avís legal i privacitat (textos a `src/app/data/legal.data.ts`) |
| 🔗 LinkedIn | `linkedin` | Enllaç al perfil |

### Serveis clau

| Servei | Funció |
|---|---|
| `WindowManagerService` | Estat de totes les finestres (obertes, focus, z-index, mida i posició) |
| `TranslationService` | Idioma del Shell. El difon a totes les apps amb `postMessage` |
| `DispositiuService` | Detecta pantalla tàctil (`pointer: coarse`) i activa el mode mòbil |
| `VoronoiService` | Generació del fons |

### Escriptori vs. tàctil

- **Escriptori:** finestres flotants i encaix lateral.
- **Tàctil** (`pointer: coarse`): les apps s'obren sempre maximitzades i cap finestra pot sortir de la pantalla. Si a la barra de tasques no hi caben els noms, només s'hi mostren els logos.

Les URL de cada app (iframe) són a `src/environments/environment(.prod).ts`, mai escrites directament al codi.

---

## 4. Les 8 micro-apps

Totes són a `projects/<id>/`. Cadascuna és una app Angular completa, publicada al seu propi subdomini.

### 👤 Sobre mi — `sobre-mi` · `:4201`
CV interactiu de 7 seccions (experiència, formació, habilitats…) amb un mapa il·lustrat "Fora del teclat" i popups d'aficions. Tema clar.
- **Backend:** cap. **Dades:** dins del codi (`traduccions.service.ts`).

### 🕵️ L'Impostor — `joc-impostor` · `:4204`
Joc de festa: tots reben una paraula secreta excepte l'impostor.

| # | Pantalla | Component |
|---|---|---|
| 1 | Configuració (jugadors, impostors, categoria, idioma, dificultat) | `configuracio` |
| 2 | Repartiment de rols ("toca i revela") | `repartiment`, `popup-rol` |
| 3 | Debat | `debat` |
| 4 | Revelació final | `revelacio` |

- **Backend:** `impostor-api` → `POST /api/paraules`. Hi ha 3 modes: categoria manual, aleatori amb IA i mode Ribes (llista local).
- **Estat:** `JocService` amb signals.

### 🏔️ GeoExplorer — `geoexplorer` · `:4205`
Mapa de muntanya de Catalunya (Leaflet + OpenTopoMap) amb 153 punts d'interès (cims, refugis, llacs i pàrquings). Amb un compte, l'usuari també es pot fer el seu propi mapa personal.

| Pantalla / panell | Component |
|---|---|
| Entrada (login / registre / convidat) | `pantalla-entrada`, `formulari-login`, `formulari-registre` |
| Mapa | `mapa` |
| Filtres i resultats | `panell-filtres`, `llista-resultats` |
| Detall d'un punt oficial | `detall-poi` |
| Mapa personal: categories i llocs | `panell-categories-personals`, `formulari-lloc-personal`, `detall-lloc-personal` |
| Eliminar el compte | `eliminar-compte-dialeg` |

- **Backend:** `geoexplorer-api`, i també `som-hi-api` (en eliminar el compte, s'esborren també les dades del Som-hi).

### ⚽ Més que un joc — `mes-que-un-joc` · `:4206`
4 minijocs sobre la història del Barça, per èpoques.

| Joc | Component |
|---|---|
| Menú principal | `menu-principal` |
| 1. Minuts | `joc1-minuts` |
| 2. Alineació | `joc2-alineacio` |
| 3. Dorsal | `joc3-dorsal` |
| 4. Títols | `joc4-titols` |

- **Backend:** cap. **Dades:** dataset local i fotos a `public/`. Les estrelles i el progrés es guarden al `localStorage`.

### 🏃 Som-hi — `som-hi` · `:4207`
Plans d'entrenament (córrer, bici, gimnàs, pilates, piscina…) amb calendari.

| Pantalla | Component |
|---|---|
| Login / registre (mateix compte que GeoExplorer) | `formulari-login`, `formulari-registre` |
| Galeria de 10 plans predefinits | `galeria-plans-predefinits` |
| Crear un pla (des de plantilla o des de zero) | `crear-pla`, `formulari-confirmar-pla`, `formulari-pla-des-de-zero` |
| Detall del pla i calendari | `detall-pla`, `calendari-pla`, `barra-progres` |
| Detall d'un dia i d'un entrenament | `detall-dia`, `detall-entrenament-dades` |
| Editor d'entrenaments i assignació massiva | `editor-entrenament`, `assignar-massiu` |

- **Backend:** login a `geoexplorer-api`, dades a `som-hi-api`.

### 🃏 Juguem al Truc — `juguem-al-truc` · `:4208`
El joc de cartes de Sant Pere de Ribes, multijugador en temps real, amb bots.

| Pantalla | Component |
|---|---|
| Menú inicial | `menu-inicial` |
| Com es juga | `com-jugar` |
| Crear / unir-se a una partida (amb codi) | `crear-partida`, `unir-partida`, `selector-personatge` |
| Sala d'espera (4 cadires) | `sala-espera` |
| Taula de joc | `taula-joc` (mà, marcador, overlays de Truc i mà dels 11) |
| Partida acabada | `partida-acabada` |

- **Modes:** `normal` (4 humans), `parelles`, `solo` (contra bots).
- **Backend:** `truc-api` per WebSocket (Socket.IO).

### 🗂️ Altres projectes — `altres-projectes` · `:4209`
Aparador de webs fetes a mida, amb captures i una vista prèvia (`emprovador`).
- **Backend:** cap. Per afegir-hi una web nova, cal fer-ne captures amb Playwright i afegir-la a `PROJECTES`.

### 🦜 Quinto — `quinto` · `:4210`
Comptador de partides per al quinto de Nadal: resta el canvi dels cobradors i reparteix el que ha pagat la gent entre entitat, pot i premi. Taula de partides i descàrrega (imatge amb taula i gràfica, o Excel).
- **Backend:** cap. Les dades es desen al `localStorage` del dispositiu.

---

## 5. Els 4 backends

| API | Tecnologia | Port local | BD | Ubicació |
|---|---|---|---|---|
| **geoexplorer-api** | NestJS, Prisma, Mongoose | 3000 | PostgresGeo + MongoGeo | repo `geoexplorer-api` |
| **som-hi-api** | NestJS, Prisma | 3001 | PostgresSomhi | `back/som-hi/som-hi-api` |
| **truc-api** | NestJS, Socket.IO | 3002 | — (memòria) | `back/truc/truc-api` |
| **impostor-api** | Express, Groq SDK | 3003 | — | `back/joc-impostor` |

### geoexplorer-api
| Mètode | Ruta | Auth | Funció |
|---|---|---|---|
| POST | `/auth/registre` | — | Crear compte |
| POST | `/auth/login` | — | Iniciar sessió |
| POST | `/auth/refresh` | cookie | Nou access token |
| POST | `/auth/logout` | cookie | Tancar sessió |
| DELETE | `/auth/compte` | JWT + contrasenya | Eliminar compte (RGPD) |
| GET | `/pois?regio=` | — | Punts oficials |
| GET · POST · DELETE | `/categories` | JWT | Categories personals |
| GET · POST · DELETE | `/llocs` | JWT | Llocs personals |

### som-hi-api (totes amb JWT)
| Ruta | Funció |
|---|---|
| `/plans-predefinits` | Les 10 plantilles |
| `/plans`, `/plans/:id` | Plans de l'usuari, amb el % completat |
| `/plans/:plaId/entrenaments`, `/entrenaments/:id` | Definicions d'entrenament |
| `/plans/:plaId/assignacions` (+ `/massiu`), `/assignacions/:id` | Entrenaments col·locats al calendari |
| `DELETE /compte` | Esborra totes les dades de l'usuari |

### truc-api (esdeveniments Socket.IO)
`consultar_sala`, `crear_sala`, `unir_sala`, `reconnectar`, `iniciar_partida`, `jugar_carta`, `cantar_truc`, `respondre_truc`, `decidir_ma11`, `fer_senyal`, `abandonar_partida`, `tornar_a_jugar`.
> ⚠️ Les partides viuen a la memòria del servidor: **només hi pot haver 1 rèplica**, i en reiniciar-lo es perden les partides en curs. Hi ha un màxim de 500 sales, i les sales sense humans s'esborren al cap de 30 min.

### impostor-api
| Mètode | Ruta | Funció |
|---|---|---|
| POST | `/api/paraules` | Genera la paraula secreta i la categoria amb Groq (`openai/gpt-oss-120b`) |

> Cada crida gasta quota de Groq, i per això té límit de peticions i CORS tancat.

Totes les APIs responen a `GET /` amb un missatge d'estat. Swagger (`/docs`) només està disponible en local, no en producció.

---

## 6. Bases de dades

| BD (nom a Railway) | Tipus | Qui la fa servir | Taules / col·leccions |
|---|---|---|---|
| **PostgresGeo** | PostgreSQL | geoexplorer-api | `usuaris` (id, nom, email, password_hash, creat_el), `refresh_tokens` |
| **MongoGeo** | MongoDB | geoexplorer-api | `pois` (153 punts oficials), `categories_personals`, `llocs_personals` |
| **PostgresSomhi** | PostgreSQL | som-hi-api | `plans_predefinits`, `entrenaments_predefinits`, `plans`, `entrenaments`, `assignacions` |

- **Contrasenyes:** guardades amb bcrypt, mai en clar.
- **Som-hi no té taula d'usuaris:** fa servir el mateix `usuariId` del JWT de GeoExplorer.
- **Dades inicials (seeds):** `npm run seed:pois` (geo) i `npm run seed:plans-predefinits` (som-hi). Es poden tornar a executar sense duplicar res.
- **Migracions:** Prisma, aplicades automàticament a cada desplegament de Railway (*pre-deploy command*).

---

## 7. Comptes d'usuari i sessions

Un sol compte serveix per a **GeoExplorer i Som-hi**.

```
 1. Login     app ──POST /auth/login──► geoexplorer-api
              ◄── accessToken (curt) al cos + refreshToken en cookie HttpOnly

 2. Ús        app ──Authorization: Bearer <accessToken>──► geoexplorer-api / som-hi-api
              (som-hi-api valida el token amb el mateix JWT_ACCESS_SECRET, sense consultar cap BD)

 3. Renovar   quan caduca: POST /auth/refresh (amb la cookie) ──► nou accessToken

 4. Eliminar  DELETE /auth/compte (geo) i després DELETE /compte (som-hi)
```

- Cookie: `refresh_geoexplorer` o `refresh_som-hi`, `HttpOnly`, `SameSite=Strict`, path `/auth`. El JavaScript de la pàgina no la pot llegir.
- ⚠️ `JWT_ACCESS_SECRET` ha de ser **idèntic** a geoexplorer-api i a som-hi-api.

---

## 8. Comunicació entre peces

| De → A | Via | Missatge |
|---|---|---|
| Shell → apps | `postMessage` | `{ origen: 'os-shell', tipus: 'idioma', valor }` en canviar d'idioma i en carregar cada iframe |
| Apps → Shell | `postMessage` | `{ origen: 'os-app', tipus: 'obrir-legal' }`. El Shell en valida l'origen |
| Apps → APIs | HTTPS (fetch / HttpClient) | REST |
| Truc → truc-api | WebSocket (Socket.IO) | Esdeveniments del joc |
| impostor-api → Groq | HTTPS | Prompt i paraula generada |

El Shell **no crida cap API**: només incrusta les apps.

---

## 9. Dades guardades al navegador

| Clau (`localStorage`) | App | Contingut |
|---|---|---|
| `geoexplorer_sessio` | GeoExplorer | Usuari i access token |
| `geoexplorer_amplaria_lateral` | GeoExplorer | Amplada del panell lateral |
| `som_hi_sessio` | Som-hi | Usuari i access token |
| `mqj-progres-v1` | Més que un joc | Estrelles i progrés |
| `truc-sessio-activa` | Truc | Sala actual, per tornar-hi en recarregar la pàgina |

No hi ha cookies de seguiment ni d'analítica (així ho diu també el text legal).

---

## 10. Seguretat

| Capa | Mesura |
|---|---|
| Webs | `public/_headers` a cada app: **CSP** pròpia, **HSTS** i `frame-ancestors`. Les apps només es poden incrustar al Shell, i el Shell no es pot incrustar enlloc |
| APIs | `helmet`, CORS tancat als dominis dels fronts, límit de peticions (120/min en general i 5/min a login, registre i eliminar compte) |
| Producció | Secrets JWT de ≥32 caràcters, `TRUST_PROXY` darrere de Railway i Cloudflare, Swagger desactivat |
| Fonts | Servides des del mateix domini (Fontsource), mai des de Google Fonts |
| Validació | DTO a tots els endpoints, i escapament de l'HTML en els textos que es mostren a Leaflet |

> 🔔 **Si una app passa a fer servir un domini nou** (una API, imatges o un iframe), cal afegir-lo a la CSP del seu `public/_headers`. Si no, el navegador el bloqueja.

---

## 11. Mapa de la documentació (.md)

### Front (`C:\portafolis\front\RogerTorrents-portafolis`)
| Fitxer | Per a què serveix |
|---|---|
| `README.md` | Presentació curta del projecte |
| `CLAUDE.md` | Regles per a la IA: ports, idioma del codi i quins .md llegir |
| **`GUIA-PORTAFOLIS.md`** | Aquest document |
| `context/os-shell/windows-system.md` | Comportament de les finestres, la barra de tasques, el mòbil i l'idioma |
| `context/os-shell/global-styles.md` | Variables CSS i capes (`z-index`) |
| `context/os-shell/angular-rules.md` | Regles d'Angular (standalone, signals, `@if`/`@for`) |
| `context/apps/sobre-mi/sobre-mi.md` | Seccions, contingut i imatges |
| `context/apps/joc-impostor/joc-impostor.md` | Contracte de l'API, regles i les 4 pantalles |
| `context/apps/geoexplorer/geoexplorer.md` | Arquitectura, disseny i versió mòbil |
| `context/apps/geoexplorer/geoexplorer-backend-brief.md` | Encàrrec original del backend |
| `context/apps/mes-que-un-joc/*.md` | Jocs, dades, fotos de jugadors i imatges de títols |
| `context/apps/som-hi/*.md` | Arquitectura, pantalles i fotos d'exercicis |
| `context/apps/juguem-al-truc/juguem-al-truc.md` | Regles del joc, esdeveniments Socket.IO i historial de bugs (el més llarg) |
| `context/apps/altres-projectes/altres-projectes.md` | Com afegir una web nova |
| `context/apps/quinto/quinto.md` | Model de dades, càlcul i disseny del comptador |
| `.claude/commands/crearApp.md` | Ordre `/crearApp` per generar una app nova |

### Back (`C:\portafolis\back`)
| Fitxer | Per a què serveix |
|---|---|
| `geo-explorer/geoexplorer-api/README.md` | Posada en marxa i endpoints |
| `geo-explorer/geoexplorer-api/CONTEXT.md` | Decisions, POIs i problemes resolts |
| `som-hi/som-hi-api/README.md` · `CONTEXT.md` | El mateix per a Som-hi |
| `truc/truc-api/README.md` | Resum del servidor del Truc |

---

## 12. Treballar en local

```bash
# Front (des de C:\portafolis\front\RogerTorrents-portafolis)
npm run start:all          # Shell + 8 apps (4200–4210)
npm start                  # només el Shell
npx ng build <app>         # build de producció a dist/<app>
npx ng test <app> --watch=false

# Bases de dades locals (Docker)
cd back/geo-explorer/geoexplorer-api && docker compose up -d postgres mongo   # 5432 i 27018
cd back/som-hi/som-hi-api            && docker compose up -d postgres         # 5433

# Cada API
npm run start:dev
```

| Peça | Port local |
|---|---|
| Shell | 4200 |
| sobre-mi · joc-impostor · geoexplorer · mes-que-un-joc · som-hi · juguem-al-truc · altres-projectes · quinto | 4201 · 4204 · 4205 · 4206 · 4207 · 4208 · 4209 · 4210 |
| geoexplorer-api · som-hi-api · truc-api · impostor-api | 3000 · 3001 · 3002 · 3003 |
| Postgres geo · Mongo geo · Postgres som-hi | 5432 · 27018 · 5433 |

Els secrets locals són als fitxers `.env` de cada backend, i els de producció a `.env.production.local`. Cap dels dos es puja a git.

---

# PART 2 — DESPLEGAMENT I MANTENIMENT

## 13. Esquema de producció

```
                      Visitant (navegador)
                              │
                              ▼
            ┌────────────────────────────────────┐
            │ CLOUDFLARE  (DNS + proxy + HTTPS)  │  certificat *.rogertorrents.com
            └───────┬─────────────────────┬──────┘
                    │                     │
     webs: *.rogertorrents.com   APIs: api-*.rogertorrents.com
                    │                     │ (Proxied, SSL "Full")
                    ▼                     ▼
       ┌──────────────────────┐  ┌──────────────────────────────┐
       │ CLOUDFLARE PAGES     │  │ RAILWAY  (projecte)          │
       │ 9 projectes rt-*     │  │ geoexplorer-api  som-hi-api  │
       │ build des de GitHub  │  │ truc-api         impostor-api│
       └──────────▲───────────┘  │ PostgresGeo PostgresSomhi    │
                  │              │ MongoGeo                     │
                  │              └──────────────▲───────────────┘
                  │  git push                   │ git push
             ┌────┴─────────────────────────────┴────┐
             │                GITHUB                 │
             └───────────────────────────────────────┘

   PIENSA SOLUTIONS: registre del domini (renovació anual) + correu @rogertorrents.com
```

---

## 14. Serveis externs i què fa cadascun

| Servei | Per a què | Cost aprox. | Accés |
|---|---|---|---|
| **Cloudflare** | DNS del domini, proxy i HTTPS de tot, i allotjament de les 9 webs (Pages) | Gratuït | dash.cloudflare.com |
| **Railway** | 4 APIs i 3 bases de dades | Pla Hobby, ≈ 8–12 $/mes segons l'ús | railway.com |
| **Piensa Solutions** | Registre del domini i correu | Renovació anual del domini i del correu | Panell de Piensa (`panel.rogertorrents.com`) |
| **GitHub** | Codi; dispara els desplegaments | Gratuït | github.com/RogerTorrents |
| **Groq** | IA de l'Impostor | Gratuït amb límits | console.groq.com |
| **OpenTopoMap** | Teules del mapa del GeoExplorer | Gratuït | — |

---

## 15. URLs i ports

### Webs (Cloudflare Pages)
| URL pública | Projecte Pages | Comanda de build | Carpeta de sortida |
|---|---|---|---|
| `rogertorrents.com` · `www` | `rt-shell` | `npx ng build` | `dist/RogerTorrents-portafolis/browser` |
| `sobre-mi.rogertorrents.com` | `rt-sobre-mi` | `npx ng build sobre-mi` | `dist/sobre-mi/browser` |
| `impostor.rogertorrents.com` | `rt-impostor` | `npx ng build joc-impostor` | `dist/joc-impostor/browser` |
| `geoexplorer.rogertorrents.com` | `rt-geoexplorer` | `npx ng build geoexplorer` | `dist/geoexplorer/browser` |
| `mes-que-un-joc.rogertorrents.com` | `rt-mes-que-un-joc` | `npx ng build mes-que-un-joc` | `dist/mes-que-un-joc/browser` |
| `som-hi.rogertorrents.com` | `rt-som-hi` | `npx ng build som-hi` | `dist/som-hi/browser` |
| `truc.rogertorrents.com` | `rt-truc` | `npx ng build juguem-al-truc` | `dist/juguem-al-truc/browser` |
| `altres-projectes.rogertorrents.com` | `rt-altres-projectes` | `npx ng build altres-projectes` | `dist/altres-projectes/browser` |
| `quinto.rogertorrents.com` | `rt-quinto` | `npx ng build quinto` | `dist/quinto/browser` |

### APIs (Railway)
| URL pública | Servei Railway | Port intern | Root directory | Pre-deploy |
|---|---|---|---|---|
| `api-geoexplorer.rogertorrents.com` | geoexplorer-api | 3000 | `/` (repo propi) | `npx --yes prisma@6.19.3 migrate deploy` |
| `api-som-hi.rogertorrents.com` | som-hi-api | 3001 | `/som-hi/som-hi-api` | `npx --yes prisma@6.19.3 migrate deploy` |
| `api-truc.rogertorrents.com` | truc-api | 3002 | `/truc/truc-api` | — |
| `api-impostor.rogertorrents.com` | impostor-api | 3003 | `/joc-impostor` | — |

També tenen una adreça interna de Railway (`*-production.up.railway.app`), útil per fer proves directes.

> ⚠️ **Les APIs són `api-xxx` (amb guió) i no `api.xxx` (amb punt).** El certificat gratuït de Cloudflare (`*.rogertorrents.com`) només cobreix **un nivell** de subdomini.

---

## 16. Cloudflare

### DNS (rogertorrents.com → DNS → Records)
| Nom | Tipus | Destí | Proxy | Per a |
|---|---|---|---|---|
| `rogertorrents.com`, `www` | CNAME | `rt-shell.pages.dev` | 🟠 | Shell |
| `sobre-mi`, `impostor`, `geoexplorer`, `mes-que-un-joc`, `som-hi`, `truc`, `altres-projectes`, `quinto` | CNAME | `rt-<app>.pages.dev` | 🟠 | Apps |
| `api-geoexplorer`, `api-som-hi`, `api-truc`, `api-impostor` | CNAME | `<servei>.up.railway.app` | 🟠 | APIs |
| `_railway-verify.api-*` | TXT | `railway-verify=…` | — | Verificació de Railway (no s'han d'esborrar) |
| `@` | MX | `mx.buzondecorreo.com` | — | Correu (Piensa) |
| `@` | TXT | `v=spf1 include:_spf.buzondecorreo.com ~all` | — | SPF del correu |
| `webmail`, `autoconfig`, `autodiscover` | CNAME | `buzondecorreo.com` | 🟠 | Correu web i configuració automàtica |
| `panel` | CNAME | `pdc.piensasolutions.com` | 🟠 | Panell de Piensa |

### Configuració important
- **SSL/TLS → mode `Full`.** No el posis a "Full (strict)", perquè trencaria les APIs: Railway presenta un certificat `*.up.railway.app`.
- **Always Use HTTPS:** activat.
- **Pages → cada projecte:** connectat al repo `RogerTorrents_Portafolis` (branca `main`), amb la variable `NODE_VERSION=24` i *build watch paths* perquè un push només recompili les apps que han canviat.

---

## 17. Railway

Un projecte, **`rogertorrents`**, amb 7 serveis:

```
rogertorrents
├── geoexplorer-api ──► PostgresGeo, MongoGeo
├── som-hi-api ───────► PostgresSomhi
├── truc-api          (Replicas: 1, sense adormir-se)
├── impostor-api
├── PostgresGeo
├── PostgresSomhi
└── MongoGeo
```

### Variables de cada servei (pestanya Variables)
| Servei | Variables |
|---|---|
| geoexplorer-api | `DATABASE_URL=${{PostgresGeo.DATABASE_URL}}`, `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGINS=https://geoexplorer.rogertorrents.com,https://som-hi.rogertorrents.com`, `NODE_ENV=production`, `TRUST_PROXY` |
| som-hi-api | `DATABASE_URL=${{PostgresSomhi.DATABASE_URL}}`, `JWT_ACCESS_SECRET` (**igual que a geo**), `CORS_ORIGINS=https://som-hi.rogertorrents.com,https://geoexplorer.rogertorrents.com`, `NODE_ENV=production`, `TRUST_PROXY` |
| truc-api | `CORS_ORIGINS=https://truc.rogertorrents.com`, `NODE_ENV=production` |
| impostor-api | `GROQ_API_KEY`, `GROQ_MODEL`, `CORS_ORIGINS=https://impostor.rogertorrents.com`, `TRUST_PROXY=1` |

Els valors reals són als `.env.production.local` de cada backend. Guarda'n una còpia en un gestor de contrasenyes.

### Pestanyes útils de cada servei
| Pestanya | Per a què |
|---|---|
| **Deployments** | Historial, logs del build i *Redeploy* d'una versió anterior (rollback) |
| **Logs** | Sortida de l'API en temps real (errors, connexions a la BD) |
| **Metrics** | CPU, memòria, xarxa i peticions |
| **Variables** | Secrets i configuració |
| **Settings → Networking** | Dominis, port i dominis propis |
| **Data** (només BDs) | Veure i editar taules i col·leccions, i executar SQL |
| **Backups** (només BDs) | Còpies de seguretat, si el pla les inclou |

A **Workspace → Usage** hi ha la despesa del mes i el límit de despesa.

---

## 18. Piensa Solutions

Piensa és **on està registrat i pagat el domini** i on hi ha el **correu**. El DNS ja no el gestiona Piensa: els servidors de noms del domini apunten a Cloudflare.

| Què hi ha | On es toca |
|---|---|
| Renovació del domini `rogertorrents.com` | Panell de Piensa (vigila la data de caducitat) |
| Servidors de noms → Cloudflare | Panell de Piensa → domini → servidors DNS (no s'han de tocar) |
| Correu `@rogertorrents.com` | Panell de Piensa, webmail a `webmail.rogertorrents.com` |

> Si canvies res del correu a Piensa, els registres DNS corresponents (MX, SPF, DKIM) s'han de canviar a **Cloudflare**, no a Piensa.

---

## 19. Com publicar canvis

### 🔁 Canvi al front (Shell o una app)
```bash
cd C:\portafolis\front\RogerTorrents-portafolis
npx ng build <app>          # opcional: comprovar que compila
git add -A && git commit -m "..." && git push
```
Cloudflare Pages recompila només els projectes afectats. Pots seguir el procés a **Workers & Pages → rt-<app> → Deployments**. Tarda uns minuts. Després, fes Ctrl+F5 a la web.

### 🔁 Canvi a un backend
```bash
cd C:\portafolis\back                      # o geo-explorer\geoexplorer-api
git add -A && git commit -m "..." && git push
```
Railway redesplega només el servei que ha canviat i, si cal, n'aplica les migracions abans d'arrencar-lo.

> Si un canvi afecta el front i el backend alhora (per exemple, un endpoint nou), **desplega primer el backend**.

### 🗄️ Canvi a l'estructura d'una BD (Prisma)
1. Edita `prisma/schema.prisma` i crea la migració en local (`npm run prisma:migrate:dev`).
2. Fes commit i push de la migració. Railway l'aplicarà amb el *pre-deploy command*.

### 🌱 Tornar a carregar les dades oficials (seeds)
Des del teu ordinador, amb l'URL **pública** de la BD (Railway → BD → Variables):
```powershell
# POIs del GeoExplorer
cd C:\portafolis\back\geo-explorer\geoexplorer-api
$env:MONGODB_URI = "<MONGO_PUBLIC_URL>/geoexplorer?authSource=admin"
npm run seed:pois
Remove-Item Env:MONGODB_URI

# Plans predefinits del Som-hi
cd C:\portafolis\back\som-hi\som-hi-api
$env:DATABASE_URL = "<DATABASE_PUBLIC_URL de PostgresSomhi>"
npm run seed:plans-predefinits
Remove-Item Env:DATABASE_URL
```

### 🆕 App nova
1. `/crearApp "Nom"` a Claude Code genera l'app, el port, la icona i les traduccions.
2. Afegeix-ne l'URL a `src/environments/environment.prod.ts` (`appsUrls`).
3. Crea'n el `public/_headers` amb la CSP, copiant el d'una altra app.
4. A Cloudflare: **Pages → Create** (mateix repo, `npx ng build <app>`, `dist/<app>/browser`) → **Custom domain** `<app>.rogertorrents.com`.
5. Push.

### 🆕 API nova
1. A Railway: **+ Create → GitHub Repo**, amb el *root directory*, les variables i el port.
2. **Networking → Custom Domain** `api-<nom>.rogertorrents.com` (amb guió!).
3. A Cloudflare: CNAME `api-<nom>` → `<servei>.up.railway.app` en 🟠 **Proxied**, i el TXT `_railway-verify.api-<nom>` que doni Railway.
4. Afegeix el domini a la CSP (`connect-src`) de l'app que la fa servir.

### ⏪ Tornar enrere
- **Web:** Pages → Deployments → desplegament anterior → **Rollback**.
- **API:** Railway → Deployments → desplegament anterior → **Redeploy**.

---

## 20. Veure els usuaris i les dades

### 👥 Usuaris registrats
**Railway → PostgresGeo → Data → taula `usuaris`**: hi ha el nom, l'email i la data de registre (`creat_el`). La contrasenya només hi és com a hash.

Consultes útils (Data → **Query**):
```sql
-- Total d'usuaris
SELECT COUNT(*) FROM usuaris;

-- Últims registres
SELECT nom, email, creat_el FROM usuaris ORDER BY creat_el DESC LIMIT 20;

-- Registres per setmana
SELECT date_trunc('week', creat_el) AS setmana, COUNT(*) FROM usuaris GROUP BY 1 ORDER BY 1 DESC;

-- Sessions actives (refresh tokens vigents)
SELECT COUNT(*) FROM refresh_tokens;
```

### 🏃 Ús del Som-hi
**Railway → PostgresSomhi → Data → Query:**
```sql
-- Plans creats i quants usuaris en tenen
SELECT COUNT(*) AS plans, COUNT(DISTINCT usuari_id) AS usuaris_amb_pla FROM plans;

-- Entrenaments completats respecte al total col·locats
SELECT COUNT(*) FILTER (WHERE completat) AS fets, COUNT(*) AS total FROM assignacions;
```

### 🏔️ Ús del GeoExplorer
**Railway → MongoGeo → Data**: col·leccions `llocs_personals` i `categories_personals`.

### Alternatives des del teu ordinador
- `npx prisma studio`, amb `DATABASE_URL` apuntant a l'URL pública, obre una interfície web per navegar per les taules.
- **MongoDB Compass** amb la `MONGO_PUBLIC_URL`.

> 🔐 Són dades personals (RGPD): no les exportis ni les comparteixis, i no tornis a crear manualment comptes que algú hagi esborrat.

---

## 21. Estadístiques de visites

El portafolis **no porta cap eina d'analítica** pròpia. Les dades surten de Cloudflare, que veu tot el trànsit perquè tots els dominis estan en mode 🟠 Proxied.

| On | Què hi veus |
|---|---|
| **Cloudflare → rogertorrents.com → Analytics & Logs → Traffic** | Peticions, visitants únics, països, dispositius i trànsit per subdomini (filtre *Host*) |
| **Workers & Pages → rt-<app> → Metrics** | Peticions de cada web |
| **Security → Events** | Bots i atacs bloquejats |

**Llegir-ho bé:**
- Les visites a `rogertorrents.com` són **visites al portafolis**.
- Les visites a `geoexplorer.rogertorrents.com` (i a les altres apps) són **obertures d'aquella app**, perquè cada vegada que s'obre una finestra es carrega l'iframe.
- Les peticions a `api-*` mesuren **l'ús real** (partides, logins…), no visites.

### Si vols estadístiques més fines (opcional)
**Cloudflare Web Analytics** no fa servir cookies, i dona pàgines vistes, orígens del trànsit i Core Web Vitals.
1. Cloudflare → **Web Analytics** → afegir `rogertorrents.com`. Amb Pages es pot activar a **rt-shell → Metrics → Web Analytics**.
2. Afegeix `https://static.cloudflareinsights.com` a `script-src` i `https://cloudflareinsights.com` a `connect-src` al `public/_headers` del Shell. Si no, la CSP el bloqueja.
3. Revisa `legal.data.ts`: tot i que no fa servir cookies, és una eina d'analítica i cal mencionar-la.

---

## 22. Rendiment i salut

| Què | On |
|---|---|
| CPU, RAM i xarxa de cada API i BD | Railway → servei → **Metrics** |
| Errors de les APIs | Railway → servei → **Logs** |
| Velocitat de càrrega de les webs | [PageSpeed Insights](https://pagespeed.web.dev/) amb `https://rogertorrents.com`, o Lighthouse (F12 → Lighthouse) |
| Core Web Vitals reals | Cloudflare Web Analytics (si l'actives) |
| Despesa del mes | Railway → Workspace → **Usage** |
| Avisos si alguna cosa cau | **UptimeRobot** (gratuït): monitors de `https://rogertorrents.com` i de les 4 `https://api-*.rogertorrents.com/` |

### Comprovació ràpida que tot respon
```bash
for h in api-geoexplorer api-som-hi api-truc api-impostor; do
  curl -s -o /dev/null -w "$h: %{http_code}\n" https://$h.rogertorrents.com/
done
```
Tots han de tornar `200`.

---

## 23. Problemes coneguts i solucions

| Símptoma | Causa | Solució |
|---|---|---|
| `ERR_CERT_COMMON_NAME_INVALID`, o WebSocket "failed" | Domini d'API de dos nivells (`api.x.…`) o en DNS only sense certificat | Fer servir `api-x.…` en 🟠 Proxied |
| Railway: "Let's Encrypt rate limit reached" | Massa intents fallits d'emetre certificat | No cal certificat de Railway: amb el proxy de Cloudflare n'hi ha prou |
| Railway: "Application not found" | El domini propi no està afegit o verificat a Railway | Custom Domain + TXT `_railway-verify` |
| Error de CORS a la consola | L'origen del front no és a `CORS_ORIGINS` | Afegir-lo a les variables de Railway |
| "Refused to connect… Content Security Policy" | Domini nou que no és a la CSP | Afegir-lo al `public/_headers` de l'app |
| La web no canvia després del push | Pages encara està construint, o el canvi és fora dels *watch paths* | Pages → Deployments, i després Ctrl+F5 |
| Login del Som-hi diu que el token no és vàlid | `JWT_ACCESS_SECRET` diferent entre geo i som-hi | Igualar-los a Railway |
| Les partides del Truc desapareixen | Reinici o redesplegament de truc-api (l'estat és en memòria) | Normal; evitar desplegar-lo amb partides en curs |
| Error de `rootDir` als `tsconfig` a l'editor | Canvi de TypeScript 6 | Ja està resolt (`"rootDir": "./src"`). Si torna a sortir, *Restart TS Server* |

