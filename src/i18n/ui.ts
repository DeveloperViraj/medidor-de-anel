/** Words the header, footer and other shared parts use, in both languages. */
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
  /** The link to the other language, written in that language. */
  otherLang: { label: string; lang: string };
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
    otherLang: { label: 'En español', lang: 'es' },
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
    otherLang: { label: 'Em português', lang: 'pt-BR' },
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
    guideNav: [],
    aboutNav: [
      { href: '/es/acerca', label: 'Acerca del sitio' },
      { href: '/es/privacidad', label: 'Privacidad' },
    ],
  },
};
