/** What the ring sizer's script says, in every language. The markup's own words are in sizer.ts. */
import type { CalibrationMethod } from '../lib/calibration';
import type { Lang } from './lang';

export interface SizerMessages {
  calibrated: Record<CalibrationMethod, string>;
  /** Read out for the calibration slider. */
  pixelsPerCm: (value: string) => string;
  notACard: string;
  /** Read out for the ring slider. */
  millimetres: (value: string) => string;
  fingerNumberOnly: string;
  fingerIsCm: string;
  fingerIsMm: string;
  notAFinger: string;
  typedNumberOnly: string;
  typedIsCircumference: string;
  typedIsDiameter: string;
  notARing: string;
  linkCopied: string;
  linkFailed: string;
}

export const SIZER_MESSAGES: Record<Lang, SizerMessages> = {
  pt: {
    calibrated: {
      card: 'Tela calibrada com um cartão.',
      coin: 'Tela calibrada com uma moeda de R$ 1.',
      ruler: 'Tela calibrada com uma régua.',
    },
    pixelsPerCm: (value) => `${value} pixels por centímetro`,
    notACard:
      'Esse tamanho não parece o de um cartão de verdade. Encoste o cartão na tela e ajuste de novo.',
    millimetres: (value) => `${value} milímetros`,
    fingerNumberOnly: 'Digite só o número, por exemplo 5,6.',
    fingerIsCm: 'Parece que a medida está em centímetros. Troque a unidade para cm.',
    fingerIsMm: 'Parece que a medida está em milímetros. Troque a unidade para mm.',
    notAFinger: 'Essa medida não parece a volta de um dedo (normalmente entre 4 e 8 cm).',
    typedNumberOnly: 'Digite só o número, por exemplo 17,8.',
    typedIsCircumference:
      'Esse número parece a circunferência, não o diâmetro. Escolha "Circunferência".',
    typedIsDiameter: 'Esse número parece o diâmetro do anel. Escolha "Diâmetro".',
    notARing: 'Essa medida não parece de um anel. Confira se está em milímetros.',
    linkCopied: 'Link copiado',
    linkFailed: 'Não deu para copiar',
  },
  es: {
    calibrated: {
      card: 'Pantalla calibrada con una tarjeta.',
      coin: 'Pantalla calibrada con una moneda.',
      ruler: 'Pantalla calibrada con una regla.',
    },
    pixelsPerCm: (value) => `${value} píxeles por centímetro`,
    notACard:
      'Ese tamaño no parece el de una tarjeta de verdad. Apoya la tarjeta en la pantalla y ajusta otra vez.',
    millimetres: (value) => `${value} milímetros`,
    fingerNumberOnly: 'Escribe solo el número, por ejemplo 5.6.',
    fingerIsCm: 'Parece que la medida está en centímetros. Cambia la unidad a cm.',
    fingerIsMm: 'Parece que la medida está en milímetros. Cambia la unidad a mm.',
    notAFinger: 'Esa medida no parece el contorno de un dedo (lo normal es entre 4 y 8 cm).',
    typedNumberOnly: 'Escribe solo el número, por ejemplo 17.3.',
    typedIsCircumference:
      'Ese número parece la circunferencia, no el diámetro. Elige «Circunferencia».',
    typedIsDiameter: 'Ese número parece el diámetro del anillo. Elige «Diámetro».',
    notARing: 'Esa medida no parece la de un anillo. Revisa que esté en milímetros.',
    linkCopied: 'Enlace copiado',
    linkFailed: 'No se pudo copiar',
  },
  it: {
    calibrated: {
      card: 'Schermo calibrato con una carta di pagamento.',
      coin: 'Schermo calibrato con una moneta da 2 euro.',
      ruler: 'Schermo calibrato con un righello.',
    },
    pixelsPerCm: (value) => `${value} pixel per centimetro`,
    notACard:
      'Queste dimensioni non sembrano quelle di una carta di pagamento. Appoggia la carta sullo schermo e regola di nuovo.',
    millimetres: (value) => `${value} millimetri`,
    fingerNumberOnly: 'Scrivi solo il numero, per esempio 5,4.',
    fingerIsCm: "Sembra una misura in centimetri. Cambia l'unità in cm.",
    fingerIsMm: "Sembra una misura in millimetri. Cambia l'unità in mm.",
    notAFinger: 'Questa misura non sembra la circonferenza di un dito (di solito è tra 4 e 8 cm).',
    typedNumberOnly: 'Scrivi solo il numero, per esempio 17,2.',
    typedIsCircumference:
      'Questo numero sembra la circonferenza, non il diametro. Scegli «Circonferenza».',
    typedIsDiameter: "Questo numero sembra il diametro dell'anello. Scegli «Diametro».",
    notARing: 'Questa misura non sembra quella di un anello. Controlla che sia in millimetri.',
    linkCopied: 'Link copiato',
    linkFailed: 'Copia non riuscita',
  },
  en: {
    calibrated: {
      card: 'Screen calibrated with a bank card.',
      coin: 'Screen calibrated with a US quarter.',
      ruler: 'Screen calibrated with a ruler.',
    },
    pixelsPerCm: (value) => `${value} pixels per centimeter`,
    notACard:
      'That does not look like the size of a real card. Hold the card against the screen and adjust again.',
    millimetres: (value) => `${value} millimeters`,
    fingerNumberOnly: 'Type just the number, for example 5.4.',
    fingerIsCm: 'That looks like centimeters. Change the unit to cm.',
    fingerIsMm: 'That looks like millimeters. Change the unit to mm.',
    notAFinger: 'That does not look like the distance around a finger (usually 4 to 8 cm).',
    typedNumberOnly: 'Type just the number, for example 17.3.',
    typedIsCircumference:
      'That looks like the circumference, not the diameter. Choose "Circumference".',
    typedIsDiameter: 'That looks like the diameter of the ring. Choose "Diameter".',
    notARing: 'That does not look like a ring. Check that the number is in millimeters.',
    linkCopied: 'Link copied',
    linkFailed: 'Could not copy',
  },
  fr: {
    calibrated: {
      card: 'Écran calibré avec une carte bancaire.',
      coin: 'Écran calibré avec une pièce de 2 euros.',
      ruler: 'Écran calibré avec une règle.',
    },
    pixelsPerCm: (value) => `${value} pixels par centimètre`,
    notACard:
      "Cette taille ne ressemble pas à celle d'une vraie carte. Placez la carte contre l'écran et ajustez à nouveau.",
    millimetres: (value) => `${value} millimètres`,
    fingerNumberOnly: 'Saisissez seulement le nombre, par exemple 5,4.',
    fingerIsCm: "Cela ressemble à des centimètres. Choisissez l'unité cm.",
    fingerIsMm: "Cela ressemble à des millimètres. Choisissez l'unité mm.",
    notAFinger: 'Cela ne ressemble pas à un tour de doigt (en général entre 4 et 8 cm).',
    typedNumberOnly: 'Saisissez seulement le nombre, par exemple 17,2.',
    typedIsCircumference:
      'Cela ressemble à la circonférence, pas au diamètre. Choisissez «\u00a0Circonférence\u00a0».',
    typedIsDiameter: 'Cela ressemble au diamètre de la bague. Choisissez «\u00a0Diamètre\u00a0».',
    notARing: 'Cela ne ressemble pas à une bague. Vérifiez que la mesure est en millimètres.',
    linkCopied: 'Lien copié',
    linkFailed: 'Copie impossible',
  },
};
