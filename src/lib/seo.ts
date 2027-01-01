/**
 * Structured data (schema.org JSON-LD), emitted once per page as a single @graph.
 *
 * Every page carries the same Organization and WebSite entities under stable @ids, plus a WebPage
 * node, a BreadcrumbList below the home page, and whatever the page adds (the WebApplication on the
 * tool pages).
 *
 * Deliberately absent: aggregateRating (we have no real ratings, and Google's guidelines forbid
 * self-serving ones), HowTo (retired in 2023) and a named author (none until the owner chooses).
 * FAQPage stays on pages with real questions: Google stopped showing FAQ rich results in May 2026,
 * but the markup still describes the page accurately.
 */

import { SITE } from '../config/site';
import { HOME_PATH, type Lang } from '../i18n/lang';
import { UI } from '../i18n/ui';

export interface Crumb {
  name: string;
  /** Site-relative path, e.g. "/tabela-de-medidas-de-anel". */
  path: string;
}

export type JsonLdNode = Record<string, unknown>;

export const ORGANIZATION_ID = `${SITE.url}/#organization`;
/** One WebSite entity per language: the Spanish section has its own name and home page. */
const websiteId = (lang: Lang): string => `${SITE.url}${HOME_PATH[lang]}#website`;

/**
 * The public path of a page from Astro's URL. Builds use `format: 'file'`, so pages arrive as
 * "/sobre.html" and the home page as "/index.html"; Cloudflare Pages serves them at "/sobre" and "/".
 */
export function pagePath(pathname: string): string {
  const path = pathname
    .replace(/\.html$/, '')
    .replace(/(^|\/)index$/, '$1')
    .replace(/(.)\/$/, '$1');
  return path || '/';
}

/** Absolute URL without a trailing slash (the site serves /sobre, not /sobre/), except the root. */
export function absolute(path: string): string {
  const url = new URL(path, SITE.url).toString();
  return path === '/' ? url : url.replace(/\/$/, '');
}

export function organization(): JsonLdNode {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE.name,
    url: SITE.url,
    logo: { '@type': 'ImageObject', url: absolute('/icon-512.png'), width: 512, height: 512 },
    ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
  };
}

export function website(lang: Lang = 'pt'): JsonLdNode {
  return {
    '@type': 'WebSite',
    '@id': websiteId(lang),
    name: UI[lang].name,
    alternateName: UI[lang].toolName,
    url: lang === 'pt' ? SITE.url : absolute(HOME_PATH[lang]),
    inLanguage: UI[lang].htmlLang,
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export function breadcrumbList(crumbs: readonly Crumb[], pageUrl: string): JsonLdNode {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: absolute(crumb.path),
    })),
  };
}

export function webPage(opts: {
  lang?: Lang;
  url: string;
  title: string;
  description: string;
  hasBreadcrumb: boolean;
}): JsonLdNode {
  const lang = opts.lang ?? 'pt';
  return {
    '@type': 'WebPage',
    '@id': `${opts.url}#webpage`,
    url: opts.url,
    name: opts.title,
    description: opts.description,
    inLanguage: UI[lang].htmlLang,
    isPartOf: { '@id': websiteId(lang) },
    publisher: { '@id': ORGANIZATION_ID },
    ...(opts.hasBreadcrumb ? { breadcrumb: { '@id': `${opts.url}#breadcrumb` } } : {}),
  };
}

const APP_TEXT = {
  pt: {
    operatingSystem: 'Qualquer navegador (Android, iPhone, computador)',
    browserRequirements: 'Requer JavaScript',
    currency: 'BRL',
  },
  es: {
    operatingSystem: 'Cualquier navegador (Android, iPhone, computadora)',
    browserRequirements: 'Requiere JavaScript',
    currency: 'USD',
  },
  it: {
    operatingSystem: 'Qualsiasi browser (Android, iPhone, computer)',
    browserRequirements: 'Richiede JavaScript',
    currency: 'EUR',
  },
  en: {
    operatingSystem: 'Any browser (Android, iPhone, computer)',
    browserRequirements: 'Requires JavaScript',
    currency: 'USD',
  },
  fr: {
    operatingSystem: 'Tout navigateur (Android, iPhone, ordinateur)',
    browserRequirements: 'Nécessite JavaScript',
    currency: 'EUR',
  },
} as const;

/** The ring sizer itself: free, in the browser, no sign-up. */
export function webApplication(opts: {
  lang?: Lang;
  url: string;
  name: string;
  description: string;
}): JsonLdNode {
  const lang = opts.lang ?? 'pt';
  return {
    '@type': 'WebApplication',
    '@id': `${opts.url}#app`,
    name: opts.name,
    description: opts.description,
    url: opts.url,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: APP_TEXT[lang].operatingSystem,
    browserRequirements: APP_TEXT[lang].browserRequirements,
    inLanguage: UI[lang].htmlLang,
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: APP_TEXT[lang].currency },
    publisher: { '@id': ORGANIZATION_ID },
  };
}

export interface Faq {
  q: string;
  /** Plain text: the same words the page shows. */
  a: string;
}

export function faqPage(url: string, faqs: readonly Faq[]): JsonLdNode {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
