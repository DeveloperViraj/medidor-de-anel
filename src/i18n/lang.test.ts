import { describe, expect, it } from 'vitest';
import { counterparts, HOME_PATH, langOf, LANGS } from './lang';

describe('langOf', () => {
  it.each([
    ['/', 'pt'],
    ['/tabela-de-medidas-de-anel', 'pt'],
    ['/es', 'es'],
    ['/es/acerca', 'es'],
    ['/es.html', 'es'],
    ['/it', 'it'],
    ['/it/tabella-misure-anelli', 'it'],
    ['/it.html', 'it'],
    ['/en/privacy', 'en'],
    ['/fr', 'fr'],
    // Only a whole first segment names a language.
    ['/itens', 'pt'],
    ['/estilo', 'pt'],
    ['/entrega', 'pt'],
  ] as const)('%s is %s', (path, lang) => {
    expect(langOf(path)).toBe(lang);
  });
});

describe('counterparts', () => {
  it('links every home page', () => {
    for (const lang of LANGS) expect(counterparts(HOME_PATH[lang])).toEqual(HOME_PATH);
  });

  it('gives a page the same set whichever language asks', () => {
    expect(counterparts('/it/privacy')).toBe(counterparts('/privacidade'));
  });

  it('lists only the languages that have the page', () => {
    expect(counterparts('/it/conversione-misure-anelli')).toEqual({
      pt: '/converter-tamanho-de-anel',
      it: '/it/conversione-misure-anelli',
    });
  });

  it('is null for a page in one language only', () => {
    expect(counterparts('/medidor-de-alianca')).toBeNull();
  });
});
