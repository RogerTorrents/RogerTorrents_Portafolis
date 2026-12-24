import { Injectable, signal, computed } from '@angular/core';

export type Idioma = 'ca' | 'es' | 'en';

@Injectable({ providedIn: 'root' })
export class TranslationService {
  readonly idioma = signal<Idioma>('ca');

  readonly etiquetaIdioma = computed(() => {
    const m: Record<Idioma, string> = { ca: 'CAT', es: 'ESP', en: 'ENG' };
    return m[this.idioma()];
  });

  private readonly dict: Record<string, Record<string, string>> = {
    ca: {
      unlock: 'Desbloquejar',
      lock_message: 'Toca o prem una tecla per desbloquejar',
      lock_title: 'Roger Torrents',
      lock_subtitle: 'Portafolis Personal',
      lock_desc: "Benvingut al meu portafolis interactiu. Funciona com l'escriptori d'un ordinador: cada icona és una aplicació on trobaràs qui soc, la meva experiència, projectes i jocs.",
      minimize: 'Minimitzar',
      maximize: 'Maximitzar',
      restore: 'Restaurar la mida',
      close: 'Tancar',
      volume: 'Volum',
      language: 'Idioma',
      open: 'Obrir',
      app_sobre_mi: 'Sobre mi',
      app_fons_depantalla: 'Fons de pantalla',
      voronoi_titol: 'Diagrama de Voronoi',
      voronoi_desc: 'Els diagrames de Voronoi divideixen un pla en regions basant-se en la distància a un conjunt de punts. Apareixen a la natura en la pell de les girafes, les ales de les libèl·lules, les fulles de les plantes o les bombolles de sabó.',
      voronoi_punts: 'Nombre de punts',
      voronoi_color: 'Color base',
      voronoi_previsualitzacio: 'Previsualització',
      voronoi_acceptar: 'Acceptar',
      voronoi_restaurar: 'Restaurar',
      months_0: 'Gener', months_1: 'Febrer', months_2: 'Març', months_3: 'Abril',
      months_4: 'Maig', months_5: 'Juny', months_6: 'Juliol', months_7: 'Agost',
      months_8: 'Setembre', months_9: 'Octubre', months_10: 'Novembre', months_11: 'Desembre',
      days_0: 'Dl', days_1: 'Dt', days_2: 'Dc', days_3: 'Dj', days_4: 'Dv', days_5: 'Ds', days_6: 'Dg',
      app_linkedin: 'LinkedIn',
      linkedin_titular: 'Desenvolupador de Software',
      linkedin_ubicacio: 'Catalunya, Espanya',
      linkedin_visitar: 'Veure perfil a LinkedIn',
      linkedin_nota: 'S\'obrirà en una nova pestanya',
      start_pantalla_completa: 'Pantalla completa',
      start_sortir_pantalla_completa: 'Sortir de pantalla completa',
      start_reiniciar: 'Reiniciar',
      start_tancar: 'Tancar',
      app_joc_impostor: "L'Impostor",
      app_som_hi: 'Som-hi',
      app_geoexplorer: 'GeoExplorer',
      app_mes_que_un_joc: 'Més que un joc',
      app_juguem_al_truc: 'Juguem al Truc',
      app_altres_projectes: 'Altres projectes',
      app_quinto: 'Quinto',
      app_legal: 'Privacitat i avís legal',
      legal_tab_privacitat: 'Privacitat',
      legal_tab_avis: 'Avís legal',
      legal_actualitzacio: 'Darrera actualització',
    },
    es: {
      unlock: 'Desbloquear',
      lock_message: 'Toca o pulsa una tecla para desbloquear',
      lock_title: 'Roger Torrents',
      lock_subtitle: 'Portafolio Personal',
      lock_desc: 'Bienvenido a mi portafolio interactivo. Funciona como el escritorio de un ordenador: cada icono es una aplicación donde encontrarás quién soy, mi experiencia, proyectos y juegos.',
      minimize: 'Minimizar',
      maximize: 'Maximizar',
      restore: 'Restaurar tamaño',
      close: 'Cerrar',
      volume: 'Volumen',
      language: 'Idioma',
      open: 'Abrir',
      app_sobre_mi: 'Sobre mí',
      app_fons_depantalla: 'Fondo de pantalla',
      voronoi_titol: 'Diagrama de Voronoi',
      voronoi_desc: 'Los diagramas de Voronoi dividen un plano en regiones basándose en la distancia a un conjunto de puntos. Aparecen en la naturaleza en la piel de las jirafas, las alas de las libélulas, las hojas de las plantas o las pompas de jabón.',
      voronoi_punts: 'Número de puntos',
      voronoi_color: 'Color base',
      voronoi_previsualitzacio: 'Previsualización',
      voronoi_acceptar: 'Aceptar',
      voronoi_restaurar: 'Restaurar',
      months_0: 'Enero', months_1: 'Febrero', months_2: 'Marzo', months_3: 'Abril',
      months_4: 'Mayo', months_5: 'Junio', months_6: 'Julio', months_7: 'Agosto',
      months_8: 'Septiembre', months_9: 'Octubre', months_10: 'Noviembre', months_11: 'Diciembre',
      days_0: 'Lu', days_1: 'Ma', days_2: 'Mi', days_3: 'Ju', days_4: 'Vi', days_5: 'Sá', days_6: 'Do',
      app_linkedin: 'LinkedIn',
      linkedin_titular: 'Desarrollador de Software',
      linkedin_ubicacio: 'Cataluña, España',
      linkedin_visitar: 'Ver perfil en LinkedIn',
      linkedin_nota: 'Se abrirá en una nueva pestaña',
      start_pantalla_completa: 'Pantalla completa',
      start_sortir_pantalla_completa: 'Salir de pantalla completa',
      start_reiniciar: 'Reiniciar',
      start_tancar: 'Cerrar',
      app_joc_impostor: 'El Impostor',
      app_som_hi: 'Som-hi',
      app_geoexplorer: 'GeoExplorer',
      app_mes_que_un_joc: 'Més que un joc',
      app_juguem_al_truc: 'Juguem al Truc',
      app_altres_projectes: 'Otros proyectos',
      app_quinto: 'Quinto',
      app_legal: 'Privacidad y aviso legal',
      legal_tab_privacitat: 'Privacidad',
      legal_tab_avis: 'Aviso legal',
      legal_actualitzacio: 'Última actualización',
    },
    en: {
      unlock: 'Unlock',
      lock_message: 'Tap or press any key to unlock',
      lock_title: 'Roger Torrents',
      lock_subtitle: 'Personal Portfolio',
      lock_desc: "Welcome to my interactive portfolio. It works like a computer desktop: each icon is an app where you'll find who I am, my experience, projects and games.",
      minimize: 'Minimize',
      maximize: 'Maximize',
      restore: 'Restore down',
      close: 'Close',
      volume: 'Volume',
      language: 'Language',
      open: 'Open',
      app_sobre_mi: 'About me',
      app_fons_depantalla: 'Wallpaper',
      voronoi_titol: 'Voronoi Diagram',
      voronoi_desc: 'Voronoi diagrams divide a plane into regions based on the distance to a set of points. They appear in nature on giraffe skin, dragonfly wings, plant leaves or soap bubbles.',
      voronoi_punts: 'Number of points',
      voronoi_color: 'Base colour',
      voronoi_previsualitzacio: 'Preview',
      voronoi_acceptar: 'Apply',
      voronoi_restaurar: 'Reset',
      months_0: 'January', months_1: 'February', months_2: 'March', months_3: 'April',
      months_4: 'May', months_5: 'June', months_6: 'July', months_7: 'August',
      months_8: 'September', months_9: 'October', months_10: 'November', months_11: 'December',
      days_0: 'Mo', days_1: 'Tu', days_2: 'We', days_3: 'Th', days_4: 'Fr', days_5: 'Sa', days_6: 'Su',
      app_linkedin: 'LinkedIn',
      linkedin_titular: 'Software Developer',
      linkedin_ubicacio: 'Catalonia, Spain',
      linkedin_visitar: 'View LinkedIn profile',
      linkedin_nota: 'Opens in a new tab',
      start_pantalla_completa: 'Fullscreen',
      start_sortir_pantalla_completa: 'Exit fullscreen',
      start_reiniciar: 'Restart',
      start_tancar: 'Close',
      app_joc_impostor: 'The Impostor',
      app_som_hi: 'Som-hi',
      app_geoexplorer: 'GeoExplorer',
      app_mes_que_un_joc: 'More than a game',
      app_juguem_al_truc: 'Juguem al Truc',
      app_altres_projectes: 'Other projects',
      app_quinto: 'Quinto',
      app_legal: 'Privacy & legal notice',
      legal_tab_privacitat: 'Privacy',
      legal_tab_avis: 'Legal notice',
      legal_actualitzacio: 'Last updated',
    },
  };

  setLang(l: Idioma) {
    this.idioma.set(l);
    this.difondreIdioma();
  }

  getLang() {
    return this.idioma();
  }

  t(key: string): string {
    return this.dict[this.idioma()]?.[key] ?? key;
  }

  /** Notifica l'idioma actual a totes les apps obertes en iframe (crida'l
   *  també en obrir-se una app nova, perquè arrenqui amb l'idioma correcte
   *  en lloc del seu default intern). */
  difondreIdioma(): void {
    document.querySelectorAll<HTMLIFrameElement>('iframe').forEach((iframe) => this.enviarIdiomaA(iframe));
  }

  /** Envia l'idioma actual del Shell a un únic iframe, via postMessage
   *  (Shell i apps són orígens diferents — 4200 vs 420X — no hi ha cap
   *  altra via de comunicació entre ells). */
  enviarIdiomaA(iframe: HTMLIFrameElement): void {
    if (!iframe.src) return;
    let origen: string;
    try {
      origen = new URL(iframe.src).origin;
    } catch {
      return;
    }
    iframe.contentWindow?.postMessage({ origen: 'os-shell', tipus: 'idioma', valor: this.idioma() }, origen);
  }
}
