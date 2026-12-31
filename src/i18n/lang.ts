/**
 * The site speaks Portuguese (Brazil) at the root and Spanish under /es. Everything that depends on
 * the language starts from the page's own path, so a component never needs to be told twice.
 */
export type Lang = 'pt' | 'es';

export const langOf = (path: string): Lang => (/^\/es(?=[/.]|$)/.test(path) ? 'es' : 'pt');

export const HOME_PATH: Record<Lang, string> = { pt: '/', es: '/es' };

/**
 * Pages that answer the same question in both languages, for the hreflang links. A page without a
 * counterpart stays out of the list and gets no alternates.
 */
const COUNTERPARTS: readonly { pt: string; es: string }[] = [
  { pt: '/', es: '/es' },
  { pt: '/tabela-de-medidas-de-anel', es: '/es/tabla-de-tallas-de-anillos' },
  { pt: '/como-medir-tamanho-de-anel', es: '/es/como-saber-mi-talla-de-anillo' },
  { pt: '/medidor-de-anel-para-imprimir', es: '/es/medidor-de-anillos-para-imprimir' },
  { pt: '/sobre', es: '/es/acerca' },
  { pt: '/privacidade', es: '/es/privacidad' },
];

/** Both addresses of a page, or null when it exists in one language only. */
export const counterparts = (path: string): { pt: string; es: string } | null =>
  COUNTERPARTS.find((pair) => pair.pt === path || pair.es === path) ?? null;
