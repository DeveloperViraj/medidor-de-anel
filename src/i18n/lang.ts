/**
 * The site speaks Portuguese (Brazil) at the root, and Spanish, Italian, English and French under
 * /es, /it, /en and /fr.
 * Everything that depends on the language starts from the page's own path, so a component never
 * needs to be told twice.
 */
export const LANGS = ['pt', 'es', 'it', 'en', 'fr'] as const;

export type Lang = (typeof LANGS)[number];

export const langOf = (path: string): Lang =>
  (/^\/(es|it|en|fr)(?=[/.]|$)/.exec(path)?.[1] as Lang | undefined) ?? 'pt';

export const HOME_PATH: Record<Lang, string> = {
  pt: '/',
  es: '/es',
  it: '/it',
  en: '/en',
  fr: '/fr',
};

/** The link to each language, written in that language. */
export const LANG_LINK: Record<Lang, string> = {
  pt: 'Em português',
  es: 'En español',
  it: 'In italiano',
  en: 'In English',
  fr: 'En français',
};

/** Addresses of one page in the languages that have it. */
export type Counterparts = Partial<Record<Lang, string>>;

/**
 * Pages that answer the same question in more than one language, for the hreflang links. A page
 * without a counterpart stays out of the list and gets no alternates.
 */
const COUNTERPARTS: readonly Counterparts[] = [
  HOME_PATH,
  {
    pt: '/tabela-de-medidas-de-anel',
    es: '/es/tabla-de-tallas-de-anillos',
    it: '/it/tabella-misure-anelli',
  },
  {
    pt: '/como-medir-tamanho-de-anel',
    es: '/es/como-saber-mi-talla-de-anillo',
    it: '/it/come-misurare-un-anello',
  },
  {
    pt: '/medidor-de-anel-para-imprimir',
    es: '/es/medidor-de-anillos-para-imprimir',
    it: '/it/misuratore-anelli-da-stampare',
  },
  { pt: '/tamanho-de-pulseira', es: '/es/medidor-de-muneca-para-pulseras' },
  { pt: '/fita-metrica-para-imprimir', es: '/es/cinta-metrica-para-imprimir' },
  { pt: '/converter-tamanho-de-anel', it: '/it/conversione-misure-anelli' },
  {
    pt: '/tamanho-de-anel-shein-china',
    es: '/es/talla-de-anillo-shein',
    it: '/it/misura-anello-shein',
    en: '/en/temu-ring-size-chart',
    fr: '/fr/taille-bague-temu-shein',
  },
  { pt: '/sobre', es: '/es/acerca', it: '/it/informazioni', en: '/en/about', fr: '/fr/a-propos' },
  {
    pt: '/privacidade',
    es: '/es/privacidad',
    it: '/it/privacy',
    en: '/en/privacy',
    fr: '/fr/confidentialite',
  },
];

/** Every address of a page, its own included, or null when it exists in one language only. */
export const counterparts = (path: string): Counterparts | null =>
  COUNTERPARTS.find((page) => LANGS.some((lang) => page[lang] === path)) ?? null;
