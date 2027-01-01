/** The web app manifest of each language, so a home-screen icon opens the page it was made from. */
import { SITE } from '../config/site';
import { HOME_PATH, type Lang } from '../i18n/lang';
import { UI } from '../i18n/ui';
import { BRAND } from './brand';

const TEXT: Record<Lang, { tagline: string; description: string }> = {
  pt: {
    tagline: SITE.tagline,
    description: 'Descubra o seu aro na tela do celular, sem cadastro, sem app e sem cobrança.',
  },
  es: {
    tagline: 'mide tu talla en la pantalla',
    description: 'Descubre tu talla de anillo en la pantalla, sin registro, sin app y sin pagar.',
  },
  it: {
    tagline: 'scopri la tua misura sullo schermo',
    description:
      'Scopri la misura del tuo anello sullo schermo, senza registrazione, senza app e senza pagare.',
  },
  en: {
    tagline: 'find your size on your screen',
    description: 'Find your ring size on your screen. No sign-up, no app, nothing to pay.',
  },
  fr: {
    tagline: "trouvez votre taille à l'écran",
    description:
      "Trouvez votre taille de bague à l'écran, sans inscription, sans application et sans rien payer.",
  },
};

export const manifest = (lang: Lang): Response =>
  new Response(
    JSON.stringify({
      // French puts a no-break space before the colon.
      name: `${UI[lang].name}${lang === 'fr' ? '\u00a0' : ''}: ${TEXT[lang].tagline}`,
      short_name: SITE.shortName,
      description: TEXT[lang].description,
      start_url: HOME_PATH[lang],
      scope: HOME_PATH[lang],
      display: 'standalone',
      background_color: '#fbfbfd',
      theme_color: BRAND.tile,
      lang: UI[lang].htmlLang,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
