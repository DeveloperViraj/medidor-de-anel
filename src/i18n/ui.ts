/** Words the header, footer and other shared parts use, in every language. */
import { SITE } from '../config/site';
import type { Lang } from './lang';

export interface NavItem {
  href: string;
  label: string;
}

interface Ui {
  /** The brand as this language says it. */
  name: string;
  /** hreflang and <html lang>. */
  htmlLang: string;
  /** Open Graph wants an underscore. */
  ogLocale: string;
  toolName: string;
  skip: string;
  mainNav: string;
  menu: string;
  measureNow: string;
  breadcrumbs: string;
  home: string;
  toDark: string;
  toLight: string;
  changeTheme: string;
  support: string;
  newTab: string;
  footer: {
    pitch: string;
    helped: string;
    note: string;
    measure: string;
    guides: string;
    site: string;
  };
  cta: { title: string; text: string; label: string };
  /** Shown in the header on wide screens, and first in the phone menu. */
  primaryNav: readonly NavItem[];
  /** The rest of the guides, in the phone menu and the footer. */
  guideNav: readonly NavItem[];
  aboutNav: readonly NavItem[];
}

/**
 * Pages join the nav lists when they exist, so the header and footer never link to a 404.
 */
export const UI: Record<Lang, Ui> = {
  pt: {
    name: SITE.name,
    htmlLang: SITE.locale,
    ogLocale: SITE.ogLocale,
    toolName: 'Medidor de anel online',
    skip: 'Pular para o conteúdo',
    mainNav: 'Principal',
    menu: 'Menu',
    measureNow: 'Medir agora',
    breadcrumbs: 'Você está em',
    home: 'Início',
    toDark: 'Mudar para o tema escuro',
    toLight: 'Mudar para o tema claro',
    changeTheme: 'Mudar o tema',
    support: SITE.support.label,
    newTab: '(abre em nova aba)',
    footer: {
      pitch:
        'Sem cadastro, sem app, sem cobrança. A medida fica no seu aparelho, a não ser que você compartilhe o link do resultado.',
      helped: 'Se te ajudou:',
      note: 'As medidas são uma orientação. Antes de comprar, confira o diâmetro em milímetros na tabela da loja.',
      measure: 'Medir',
      guides: 'Guias',
      site: 'O site',
    },
    cta: {
      title: 'Meça agora na tela do celular',
      text: 'Calibre com um cartão ou uma moeda de R$ 1 e descubra o aro em menos de um minuto. Grátis, sem cadastro.',
      label: 'Abrir o medidor',
    },
    primaryNav: [
      { href: '/tabela-de-medidas-de-anel', label: 'Tabela' },
      { href: '/como-medir-tamanho-de-anel', label: 'Como medir' },
      { href: '/medidor-de-alianca', label: 'Alianças' },
      { href: '/medidor-de-anel-para-imprimir', label: 'Para imprimir' },
    ],
    guideNav: [
      { href: '/medidor-de-dedo-online', label: 'Medidor de dedo' },
      { href: '/tamanho-de-pulseira', label: 'Tamanho de pulseira' },
      { href: '/fita-metrica-para-imprimir', label: 'Fita métrica para imprimir' },
      { href: '/tamanho-de-anel-shein-china', label: 'Tamanho de anel na Shein' },
      { href: '/converter-tamanho-de-anel', label: 'Converter tamanho' },
      {
        href: '/por-que-o-aro-muda-de-loja-para-loja',
        label: 'Por que o aro muda de loja para loja',
      },
      {
        href: '/como-descobrir-tamanho-de-anel-em-segredo',
        label: 'Descobrir o tamanho em segredo',
      },
    ],
    aboutNav: [
      { href: '/sobre', label: 'Sobre' },
      { href: '/privacidade', label: 'Privacidade' },
      { href: '/termos', label: 'Termos de uso' },
      { href: '/contato', label: 'Contato' },
    ],
  },
  es: {
    name: 'Medidor de Anillos',
    htmlLang: 'es',
    ogLocale: 'es_LA',
    toolName: 'Medidor de anillos online',
    skip: 'Ir al contenido',
    mainNav: 'Principal',
    menu: 'Menú',
    measureNow: 'Medir ahora',
    breadcrumbs: 'Estás en',
    home: 'Inicio',
    toDark: 'Cambiar al tema oscuro',
    toLight: 'Cambiar al tema claro',
    changeTheme: 'Cambiar el tema',
    support: 'Invítame a un café',
    newTab: '(se abre en otra pestaña)',
    footer: {
      pitch:
        'Sin registro, sin app y sin pagar. La medida se queda en tu dispositivo, salvo que compartas el enlace del resultado.',
      helped: 'Si te sirvió:',
      note: 'Las medidas son una orientación. Antes de comprar, compara el diámetro en milímetros con la tabla de la joyería.',
      measure: 'Medir',
      guides: 'Guías',
      site: 'El sitio',
    },
    cta: {
      title: 'Mide ahora en tu pantalla',
      text: 'Calibra con una tarjeta y descubre tu talla en menos de un minuto. Gratis y sin registro.',
      label: 'Abrir el medidor',
    },
    primaryNav: [
      { href: '/es/tabla-de-tallas-de-anillos', label: 'Tabla de tallas' },
      { href: '/es/como-saber-mi-talla-de-anillo', label: 'Cómo medir' },
      { href: '/es/medidor-de-anillos-para-imprimir', label: 'Para imprimir' },
    ],
    guideNav: [
      { href: '/es/talla-de-anillo-shein', label: 'Talla de anillo en Shein' },
      { href: '/es/medidor-de-unas-para-imprimir', label: 'Medidor de uñas para imprimir' },
      { href: '/es/medidor-de-muneca-para-pulseras', label: 'Medidor de muñeca para pulseras' },
      { href: '/es/cinta-metrica-para-imprimir', label: 'Cinta métrica para imprimir' },
    ],
    aboutNav: [
      { href: '/es/acerca', label: 'Acerca del sitio' },
      { href: '/es/privacidad', label: 'Privacidad' },
    ],
  },
  it: {
    name: 'Misuratore Anelli',
    htmlLang: 'it',
    ogLocale: 'it_IT',
    toolName: 'Misuratore anelli online',
    skip: 'Vai al contenuto',
    mainNav: 'Principale',
    menu: 'Menu',
    measureNow: 'Misura ora',
    breadcrumbs: 'Ti trovi in',
    home: 'Home',
    toDark: 'Passa al tema scuro',
    toLight: 'Passa al tema chiaro',
    changeTheme: 'Cambia tema',
    support: 'Offrimi un caffè',
    newTab: '(si apre in una nuova scheda)',
    footer: {
      pitch:
        'Senza registrazione, senza app e senza pagare. La misura resta sul tuo dispositivo, a meno che tu non condivida il link al risultato.',
      helped: 'Ti è stato utile?',
      note: 'Le misure sono indicative. Prima di comprare, confronta il diametro in millimetri con la tabella della gioielleria.',
      measure: 'Misurare',
      guides: 'Guide',
      site: 'Il sito',
    },
    cta: {
      title: 'Misura ora sullo schermo',
      text: 'Calibra con una carta di pagamento e scopri la tua misura in meno di un minuto. Gratis e senza registrazione.',
      label: 'Apri il misuratore',
    },
    primaryNav: [
      { href: '/it/tabella-misure-anelli', label: 'Tabella misure' },
      { href: '/it/conversione-misure-anelli', label: 'Conversione' },
      { href: '/it/come-misurare-un-anello', label: 'Come misurare' },
      { href: '/it/misuratore-anelli-da-stampare', label: 'Da stampare' },
    ],
    guideNav: [{ href: '/it/misura-anello-shein', label: 'Misura anello Shein e cinese' }],
    aboutNav: [
      { href: '/it/informazioni', label: 'Informazioni sul sito' },
      { href: '/it/privacy', label: 'Privacy' },
    ],
  },
  en: {
    name: 'Ring Sizer',
    htmlLang: 'en',
    ogLocale: 'en_US',
    toolName: 'Online ring sizer',
    skip: 'Skip to content',
    mainNav: 'Main',
    menu: 'Menu',
    measureNow: 'Measure now',
    breadcrumbs: 'You are here',
    home: 'Home',
    toDark: 'Switch to dark mode',
    toLight: 'Switch to light mode',
    changeTheme: 'Change theme',
    support: 'Buy me a coffee',
    newTab: '(opens in a new tab)',
    footer: {
      pitch:
        'No sign-up, no app, nothing to pay. Your measurement stays on your device unless you share a link to it.',
      helped: 'Did it help?',
      note: "Sizes are a guide. Before you buy, compare the inside diameter in millimeters with the shop's own chart.",
      measure: 'Measure',
      guides: 'Guides',
      site: 'This site',
    },
    cta: {
      title: 'Measure your size on your screen',
      text: 'Calibrate with a bank card and read your ring size in under a minute. Free, no sign-up.',
      label: 'Open the ring sizer',
    },
    primaryNav: [
      { href: '/en/temu-ring-size-chart', label: 'Temu and Shein chart' },
      { href: '/en/chinese-ring-size-to-us', label: 'Chinese to US size' },
    ],
    guideNav: [],
    aboutNav: [
      { href: '/en/about', label: 'About' },
      { href: '/en/privacy', label: 'Privacy' },
    ],
  },
  fr: {
    name: 'Baguier en ligne',
    htmlLang: 'fr',
    ogLocale: 'fr_FR',
    toolName: 'Baguier en ligne',
    skip: 'Aller au contenu',
    mainNav: 'Principal',
    menu: 'Menu',
    measureNow: 'Mesurer',
    breadcrumbs: 'Vous êtes ici',
    home: 'Accueil',
    toDark: 'Passer au thème sombre',
    toLight: 'Passer au thème clair',
    changeTheme: 'Changer de thème',
    support: 'Offrez-moi un café',
    newTab: "(s'ouvre dans un nouvel onglet)",
    footer: {
      pitch:
        'Sans inscription, sans application et sans rien payer. La mesure reste sur votre appareil, sauf si vous partagez un lien vers le résultat.',
      helped: 'Cela vous a aidé\u00a0?',
      note: "Les tailles sont données à titre indicatif. Avant d'acheter, comparez le diamètre en millimètres avec le tableau du vendeur.",
      measure: 'Mesurer',
      guides: 'Guides',
      site: 'Le site',
    },
    cta: {
      title: "Mesurez votre taille à l'écran",
      text: "Calibrez avec une carte bancaire et lisez votre taille en moins d'une minute. Gratuit et sans inscription.",
      label: 'Ouvrir le baguier',
    },
    primaryNav: [{ href: '/fr/taille-bague-temu-shein', label: 'Taille Temu et Shein' }],
    guideNav: [],
    aboutNav: [
      { href: '/fr/a-propos', label: 'À propos' },
      { href: '/fr/confidentialite', label: 'Confidentialité' },
    ],
  },
};
