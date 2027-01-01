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
        'Sem cadastro, sem app, sem cobrança. A medida fica no seu aparelho: nada do que você mede é enviado para nós.',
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
        'Sin registro, sin app y sin pagar. La medida se queda en tu dispositivo: nada de lo que mides se envía a este sitio.',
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
        'Senza registrazione, senza app e senza pagare. La misura resta sul tuo dispositivo: niente di quello che misuri viene inviato a questo sito.',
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
};
