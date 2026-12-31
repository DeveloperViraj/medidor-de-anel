/**
 * Behaviour for src/components/RingSizer.astro. The maths lives in src/lib (unit-tested); this file
 * only reads inputs and draws the shapes. What a measurement is called differs by country, so the
 * result comes from the `SizerParts` the page hands over: brazil-result.ts or country-result.ts.
 */

import {
  CARD_LONG_MM,
  CARD_SHORT_MM,
  cardLayout,
  isPlausiblePxPerMm,
  onScreenRange,
  parseCalibration,
  sameScreen,
  zoomMoved,
  type Calibration,
  type CalibrationMethod,
  type CardLayout,
  type ScreenFingerprint,
} from '../lib/calibration';
import type { SizerMessages } from '../i18n/sizer-messages';
import { parseDecimal } from '../lib/format';
import { circumferenceFromDiameter, isPlausibleCircumference } from '../lib/sizes';
import { loadJson, saveJson } from '../lib/storage';

type Method = 'ring' | 'finger' | 'typed';

const CAL_KEY = 'mda:calibration';
/** Each −/+ press on the calibration changes the card's height by about one pixel. */
const CAL_STEP = 0.02;
const RING_STEP_MM = 0.1;
const RING_MIN_MM = 12;
const RING_MAX_MM = 25;

function currentScreen(): ScreenFingerprint {
  const shortSide = Math.min(screen.width, screen.height);
  const longSide = Math.max(screen.width, screen.height);
  // Only phones and tablets in portrait: there the viewport fills the screen unless Safari's page
  // zoom is on. Landscape adds safe-area insets, and desktops resize windows freely.
  const coarse = matchMedia('(pointer: coarse)').matches;
  const portrait = innerHeight >= innerWidth;
  const viewportRatio =
    coarse && portrait
      ? Math.round((document.documentElement.clientWidth / shortSide) * 1000) / 1000
      : null;
  return { dpr: devicePixelRatio, shortSide, longSide, viewportRatio };
}

/**
 * How many on-screen px one CSS px takes: 1 normally, 2 when pinched in twice, about 0.37 when a
 * phone browser shows the "desktop site". On phones in portrait it is measured directly (screen
 * width over the visible width in CSS px), because some browsers report visualViewport.scale = 1
 * for a desktop-site page shrunk to fit. Elsewhere the reported scale is used.
 */
function pageZoom(): number {
  const viewport = window.visualViewport;
  const portrait = innerHeight >= innerWidth;
  if (matchMedia('(pointer: coarse)').matches && portrait) {
    const visibleWidth = viewport?.width ?? document.documentElement.clientWidth;
    const zoom = Math.min(screen.width, screen.height) / visibleWidth;
    if (Number.isFinite(zoom) && zoom > 0) return Math.round(zoom * 1000) / 1000;
  }
  const scale = viewport?.scale;
  return scale && scale > 0 ? scale : 1;
}

/**
 * iPhones can be recognised from their screen size and pixel ratio, and Apple's published pixel
 * densities give the real scale. Every 3x model except the minis is 0.166 mm per CSS px (458-460
 * ppi), every 2x model 0.156 (326 ppi); 320 px at 3x is Display Zoom on a 12/13 (0.202). The
 * 375x812 3x screen is shared by the X/XS/11 Pro, the 12/13 mini and a zoomed Pro Max, so this is
 * only where the card outline starts: the person always checks it against a real card.
 * Sources: Apple tech specs as compiled at ios-resolution.com (October 2026).
 */
function iphonePxPerMm(): number | null {
  if (!/iPhone/.test(navigator.userAgent)) return null;
  const dpr = Math.round(devicePixelRatio);
  if (dpr === 3) return Math.min(screen.width, screen.height) === 320 ? 1 / 0.202 : 1 / 0.1664;
  if (dpr === 2) return 1 / 0.1558;
  return null;
}

/**
 * A first guess in on-screen px, so the shape starts near the right size. Android hides the phone
 * model from JavaScript, so it gets the width rule: phones are 64-72 mm wide for 360-430 px (about
 * 5.4-6.3 px/mm). Desktops sit near the CSS reference of 96 px per inch.
 */
function guessOnScreenPxPerMm(): number {
  const iphone = iphonePxPerMm();
  if (iphone) return iphone;
  if (matchMedia('(pointer: coarse)').matches) {
    const estimate = Math.min(screen.width, screen.height) / 66;
    return Math.min(8, Math.max(4.5, estimate));
  }
  return 96 / 25.4;
}

/**
 * Where the card's top-left corner sits in the stage, in CSS px. Fixed while the size changes.
 * Kept tight: an iPhone 12/13 mini is 57.6 mm across, only 3.6 mm more than an upright card.
 */
const CARD_CORNER = { left: 6, top: 16 };
/** Stage width the card cannot use: the corner offset, the bottom line's 6 px stub and border. */
const CARD_FIT_EXTRA = CARD_CORNER.left + 8;

/**
 * Horizontal drags on a stage resize its shape, so the edge follows the finger. Vertical drags
 * still scroll the page (the stage is touch-action: pan-y), which then cancels the drag.
 */
function dragToResize(stage: HTMLElement, onDrag: (dx: number, start: boolean) => void): void {
  let startX: number | null = null;
  stage.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    startX = event.clientX;
    onDrag(0, true);
    try {
      // Keeps the drag going when the finger slides off the stage; optional, so failures are fine.
      stage.setPointerCapture(event.pointerId);
    } catch {
      /* no active pointer (synthetic events, some embedded browsers) */
    }
  });
  stage.addEventListener('pointermove', (event) => {
    if (startX !== null) onDrag(event.clientX - startX, false);
  });
  const end = () => {
    startX = null;
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
}

/** Repeats while a −/+ button is held; one step per tap or key press. */
function holdToRepeat(button: HTMLButtonElement, step: () => void): void {
  let delay: number | undefined;
  let repeat: number | undefined;
  const stop = () => {
    clearTimeout(delay);
    clearInterval(repeat);
  };
  button.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    step();
    delay = window.setTimeout(() => {
      repeat = window.setInterval(step, 70);
    }, 400);
  });
  for (const type of ['pointerup', 'pointerleave', 'pointercancel'] as const) {
    button.addEventListener(type, stop);
  }
  // Keyboard activation arrives as a click with no pointer (detail 0); pointer clicks are handled
  // above, so they are ignored here to avoid a double step.
  button.addEventListener('click', (event) => {
    if (event.detail === 0) step();
  });
}

/** Everything that depends on the language or the country. */
export interface SizerParts {
  messages: SizerMessages;
  /** "17,8" or "17.8", as the country writes it. */
  format: (mm: number) => string;
  /** The size as people there say it, e.g. "aro 16" or "talla 7½". */
  sizeName: (circumferenceMm: number) => string;
  /** Diameter of the coin offered for calibrating. */
  coinMm: () => number;
  renderResult: (circumferenceMm: number) => void;
  /** Extra parts of a shared result link, e.g. the country. */
  linkQuery?: () => Record<string, string>;
  /** "Medir de novo" clears whatever the result part collected. */
  onRestart?: () => void;
}

/** Returns a function that redraws everything, for when the country changes. */
export function initRingSizer(root: HTMLElement, parts: SizerParts): () => void {
  const { messages, format } = parts;
  const one = <T extends Element>(selector: string): T => {
    const el = root.querySelector<T>(selector);
    if (!el) throw new Error(`Ring sizer markup is missing ${selector}`);
    return el;
  };
  const all = <T extends Element>(selector: string): T[] => [...root.querySelectorAll<T>(selector)];

  const panels = {
    calibrate: one<HTMLElement>('[data-panel="calibrate"]'),
    ring: one<HTMLElement>('[data-panel="ring"]'),
    finger: one<HTMLElement>('[data-panel="finger"]'),
    typed: one<HTMLElement>('[data-panel="typed"]'),
  };
  const calStage = one<HTMLElement>('[data-cal-stage]');
  const calRange = one<HTMLInputElement>('[data-cal-range]');
  const calCard = one<HTMLElement>('[data-cal-shape="card"]');
  const calCoin = one<HTMLElement>('[data-cal-shape="coin"]');
  const calRulerWrap = one<HTMLElement>('[data-cal-shape="ruler"]');
  const calRuler = one<SVGSVGElement>('[data-cal-ruler]');
  const ringCircle = one<HTMLElement>('[data-ring-circle]');
  const ringRange = one<HTMLInputElement>('[data-ring-range]');
  const ringLive = one<HTMLElement>('[data-ring-live]');
  const fingerInput = one<HTMLInputElement>('[data-finger-input]');
  const fingerMsg = one<HTMLElement>('[data-finger-msg]');
  const typedInput = one<HTMLInputElement>('[data-typed-input]');
  const typedMsg = one<HTMLElement>('[data-typed-msg]');
  const result = one<HTMLElement>('[data-result]');
  const copyLabel = one<HTMLElement>('[data-copy-label]');

  // The zoom the page rests at. Slider limits and steps are in CSS px, so they follow it: in
  // desktop-site mode one on-screen millimetre takes almost three times the CSS px.
  const baseZoom = pageZoom();
  const touch = matchMedia('(pointer: coarse)').matches;
  const range = onScreenRange(touch);
  const minPx = range.min / baseZoom;
  const maxPx = range.max / baseZoom;
  const calStep = CAL_STEP / baseZoom;
  const desktopSite = touch && baseZoom < 0.9;
  one<HTMLElement>('[data-desktop-note]').hidden = !desktopSite;

  const stored = parseCalibration(loadJson(CAL_KEY));
  let calibration: Calibration | null = stored;
  let calibrationStale =
    stored !== null &&
    (!sameScreen(stored.screen, currentScreen()) || zoomMoved(stored.zoom, baseZoom));
  let calMethod: CalibrationMethod = stored?.method ?? 'card';
  let pxPerMm = stored && !calibrationStale ? stored.pxPerMm : guessOnScreenPxPerMm() / baseZoom;
  // Pages can open on another method (the finger page starts on "Pelo dedo").
  const initial = root.dataset.initialMethod;
  let method: Method = initial === 'finger' || initial === 'typed' ? initial : 'ring';
  let ringDiameter = Number(ringRange.value);
  let ringTouched = false;
  /** The circumference behind the result on screen, or null when there is none. */
  let current: number | null = null;

  const checked = (name: string) =>
    root.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;

  // ---- Calibration ------------------------------------------------------------------------

  /** Card orientation and slider limit for the stage as it is now laid out. */
  const currentLayout = (): CardLayout => cardLayout(calStage.clientWidth - CARD_FIT_EXTRA, maxPx);

  function drawCalibration(): void {
    const layout = currentLayout();
    // The card's limit depends on the stage; the coin and the ruler fit at any plausible value.
    const sliderMax = calMethod === 'card' ? layout.maxPxPerMm : maxPx;
    pxPerMm = Math.min(sliderMax, Math.max(minPx, pxPerMm));
    calRange.min = String(minPx);
    calRange.max = String(sliderMax);
    calRange.value = String(pxPerMm);
    calRange.setAttribute('aria-valuetext', messages.pixelsPerCm(format(pxPerMm * 10)));
    calCard.hidden = calMethod !== 'card';
    calCoin.hidden = calMethod !== 'coin';
    calRulerWrap.hidden = calMethod !== 'ruler';
    const hintKey = calMethod === 'card' ? `card-${layout.orientation}` : calMethod;
    for (const hint of all<HTMLElement>('[data-cal-hint]')) {
      hint.hidden = hint.dataset.calHint !== hintKey;
    }
    // On a small screen the slider stops where the card would leave it; if the real card is
    // still bigger, the coin or the ruler will fit.
    one<HTMLElement>('[data-cal-limit]').hidden = !(
      calMethod === 'card' &&
      layout.limitedByScreen &&
      // Within half a percent: the slider snaps to its step, just short of the exact limit.
      pxPerMm >= sliderMax * 0.995
    );

    let stageHeight = 240;
    if (calMethod === 'card') {
      const { width, height } = cardSizePx(layout.orientation);
      calCard.style.left = `${CARD_CORNER.left}px`;
      calCard.style.top = `${CARD_CORNER.top}px`;
      calCard.style.width = `${width}px`;
      calCard.style.height = `${height}px`;
      // The card drawing is laid out flat and turned by CSS when the outline stands upright.
      calCard.dataset.orientation = layout.orientation;
      const flat = layout.orientation === 'landscape';
      calCard.style.setProperty('--card-w', `${flat ? width : height}px`);
      calCard.style.setProperty('--card-h', `${flat ? height : width}px`);
      // Real cards have corners of about 3 mm radius; drawn the same so the outline looks right.
      one<HTMLElement>('.cal-card-body').style.borderRadius = `${3 * pxPerMm}px`;
      // The full card height below the corner, plus the right line's stub underneath.
      stageHeight = Math.max(stageHeight, CARD_CORNER.top + height + 40);
    } else if (calMethod === 'coin') {
      const size = parts.coinMm() * pxPerMm;
      calCoin.style.width = `${size}px`;
      calCoin.style.height = `${size}px`;
      stageHeight = Math.max(stageHeight, size + 32);
    } else {
      drawRuler();
    }
    calStage.style.minHeight = `${stageHeight}px`;
  }

  /** The card outline in CSS px at the current calibration value. */
  function cardSizePx(orientation: CardLayout['orientation']): {
    width: number;
    height: number;
    widthMm: number;
  } {
    const upright = orientation === 'upright';
    const widthMm = upright ? CARD_SHORT_MM : CARD_LONG_MM;
    const heightMm = upright ? CARD_LONG_MM : CARD_SHORT_MM;
    return { width: widthMm * pxPerMm, height: heightMm * pxPerMm, widthMm };
  }

  function drawRuler(): void {
    const width = Math.max(0, calStage.clientWidth - 24);
    const mm = Math.floor(width / pxPerMm);
    const height = 44;
    let ticks = '';
    for (let i = 0; i <= mm; i++) {
      const x = (i * pxPerMm).toFixed(2);
      const length = i % 10 === 0 ? 24 : i % 5 === 0 ? 16 : 9;
      ticks += `<line x1="${x}" x2="${x}" y1="0" y2="${length}" stroke="currentColor" stroke-width="1"/>`;
      if (i % 10 === 0) {
        ticks += `<text x="${x}" y="40" font-size="12" text-anchor="middle" fill="currentColor">${i / 10}</text>`;
      }
    }
    calRuler.setAttribute('width', String(width));
    calRuler.setAttribute('height', String(height));
    calRuler.setAttribute('viewBox', `0 0 ${width} ${height}`);
    calRuler.innerHTML = ticks;
  }

  /** drawCalibration clamps the value to what the current layout allows. */
  function setPxPerMm(value: number): void {
    pxPerMm = value;
    drawCalibration();
  }

  calRange.addEventListener('input', () => setPxPerMm(Number(calRange.value)));

  // Dragging moves the card's right edge with the finger. Round shapes grow by the finger's
  // movement in diameter, so the rim moves at half speed: finer control where a pixel counts.
  // The ruler has no single edge to drag.
  let dragStartPx = pxPerMm;
  dragToResize(calStage, (dx, start) => {
    if (start) {
      dragStartPx = pxPerMm;
      return;
    }
    if (calMethod === 'card') {
      const { widthMm } = cardSizePx(currentLayout().orientation);
      setPxPerMm((widthMm * dragStartPx + dx) / widthMm);
    } else if (calMethod === 'coin') {
      const coinMm = parts.coinMm();
      setPxPerMm((coinMm * dragStartPx + dx) / coinMm);
    }
  });
  for (const button of all<HTMLButtonElement>('[data-cal-step]')) {
    holdToRepeat(button, () => setPxPerMm(pxPerMm + Number(button.dataset.calStep) * calStep));
  }
  for (const input of all<HTMLInputElement>('input[name="cal-method"]')) {
    input.addEventListener('change', () => {
      calMethod = input.value as CalibrationMethod;
      drawCalibration();
    });
  }

  one<HTMLButtonElement>('[data-cal-done]').addEventListener('click', () => {
    const zoom = pageZoom();
    const calMsg = one<HTMLElement>('[data-cal-msg]');
    if (!isPlausiblePxPerMm(pxPerMm, zoom)) {
      calMsg.textContent = messages.notACard;
      return;
    }
    calMsg.textContent = '';
    calibration = { pxPerMm, method: calMethod, screen: currentScreen(), zoom };
    calibrationStale = false;
    saveJson(CAL_KEY, calibration);
    showPanels();
    checkZoom();
    // Right after calibrating, the ruler check is the one way to catch a mismatched card, so it
    // starts open instead of folded away.
    one<HTMLDetailsElement>('[data-check-box]').open = true;
    panels.ring.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  one<HTMLButtonElement>('[data-recalibrate]').addEventListener('click', () => {
    calibration = null;
    showPanels();
  });

  // ---- Ring on screen ---------------------------------------------------------------------

  function drawRing(): void {
    if (!calibration) return;
    const size = `${ringDiameter * calibration.pxPerMm}px`;
    ringCircle.style.width = size;
    ringCircle.style.height = size;
    // Tall enough for the largest ring the slider allows, so the circle is never clipped.
    one<HTMLElement>('[data-ring-stage]').style.minHeight =
      `${Math.max(216, RING_MAX_MM * calibration.pxPerMm + 24)}px`;
    ringRange.value = String(ringDiameter);
    const name = parts.sizeName(circumferenceFromDiameter(ringDiameter));
    const diameter = format(ringDiameter);
    ringLive.textContent = `${diameter} mm · ${name}`;
    ringRange.setAttribute('aria-valuetext', `${messages.millimetres(diameter)}, ${name}`);

    const bar = one<HTMLElement>('[data-check-bar]');
    const barMm = calStage.clientWidth / calibration.pxPerMm >= 60 ? 50 : 30;
    bar.style.width = `${barMm * calibration.pxPerMm}px`;
    one<HTMLElement>('[data-check-label]').textContent = `${barMm / 10} cm`;
    one<HTMLElement>('[data-cal-summary]').textContent = messages.calibrated[calibration.method];
  }

  function setRing(diameter: number): void {
    // Tenths of a millimetre: the shown diameter is then the exact value, so diameter × π agrees
    // with the circumference shown beside it (15,95 would read "16,0 mm" next to "50,1 mm").
    ringDiameter = Math.min(RING_MAX_MM, Math.max(RING_MIN_MM, Math.round(diameter * 10) / 10));
    ringTouched = true;
    drawRing();
    update();
  }

  ringRange.addEventListener('input', () => setRing(Number(ringRange.value)));

  // A ring is matched to a tenth of a millimetre, so the drag is gentle: the diameter grows by the
  // finger's movement and the rim follows at half speed.
  let dragStartDiameter = ringDiameter;
  dragToResize(one<HTMLElement>('[data-ring-stage]'), (dx, start) => {
    if (!calibration) return;
    if (start) {
      dragStartDiameter = ringDiameter;
      return;
    }
    setRing(dragStartDiameter + dx / calibration.pxPerMm);
  });
  for (const button of all<HTMLButtonElement>('[data-ring-step]')) {
    holdToRepeat(button, () =>
      setRing(ringDiameter + Number(button.dataset.ringStep) * RING_STEP_MM),
    );
  }

  // ---- Typed measurements -----------------------------------------------------------------

  /** The finger strip in mm, or a message explaining what is wrong with the input. */
  function fingerCircumference(): number | string | null {
    const raw = fingerInput.value;
    if (!raw.trim()) return null;
    const value = parseDecimal(raw);
    if (Number.isNaN(value)) return messages.fingerNumberOnly;
    const unit = checked('finger-unit');
    const mm = unit === 'cm' ? value * 10 : value;
    if (isPlausibleCircumference(mm)) return mm;
    if (unit === 'mm' && isPlausibleCircumference(value * 10)) {
      return messages.fingerIsCm;
    }
    if (unit === 'cm' && isPlausibleCircumference(value)) {
      return messages.fingerIsMm;
    }
    return messages.notAFinger;
  }

  function typedCircumference(): number | string | null {
    const raw = typedInput.value;
    if (!raw.trim()) return null;
    const value = parseDecimal(raw);
    if (Number.isNaN(value)) return messages.typedNumberOnly;
    const kind = checked('typed-kind');
    const mm = kind === 'diameter' ? circumferenceFromDiameter(value) : value;
    if (isPlausibleCircumference(mm)) return mm;
    if (kind === 'diameter' && isPlausibleCircumference(value)) {
      return messages.typedIsCircumference;
    }
    if (kind === 'circumference' && isPlausibleCircumference(circumferenceFromDiameter(value))) {
      return messages.typedIsDiameter;
    }
    return messages.notARing;
  }

  fingerInput.addEventListener('input', update);
  typedInput.addEventListener('input', update);
  for (const input of all<HTMLInputElement>(
    'input[name="finger-unit"], input[name="typed-kind"]',
  )) {
    input.addEventListener('change', update);
  }

  // ---- Result -----------------------------------------------------------------------------

  function measurement(): number | null {
    if (method === 'ring') {
      return calibration && ringTouched ? circumferenceFromDiameter(ringDiameter) : null;
    }
    const value = method === 'finger' ? fingerCircumference() : typedCircumference();
    const msg = method === 'finger' ? fingerMsg : typedMsg;
    msg.textContent = typeof value === 'string' ? value : '';
    return typeof value === 'number' ? value : null;
  }

  function update(): void {
    current = measurement();
    result.hidden = current === null;
    // Lets the page around the sizer react, e.g. the aliança page saving a size per person. The
    // attribute is for scripts that start later: a shared link gives a result before they listen.
    root.dataset.circumference = current === null ? '' : String(current);
    root.dispatchEvent(new CustomEvent<number | null>('sizer:result', { detail: current }));
    if (current === null) return;
    parts.renderResult(current);
  }

  one<HTMLButtonElement>('[data-copy-link]').addEventListener('click', async () => {
    if (current === null) return;
    const url = new URL(location.href);
    url.search = new URLSearchParams({ c: current.toFixed(1), ...parts.linkQuery?.() }).toString();
    url.hash = 'medidor';
    const original = copyLabel.textContent;
    try {
      await navigator.clipboard.writeText(url.toString());
      copyLabel.textContent = messages.linkCopied;
    } catch {
      copyLabel.textContent = messages.linkFailed;
    }
    window.setTimeout(() => (copyLabel.textContent = original), 2500);
  });

  function restart(): void {
    ringTouched = false;
    fingerInput.value = '';
    typedInput.value = '';
    parts.onRestart?.();
    update();
    root.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  one<HTMLButtonElement>('[data-restart]').addEventListener('click', restart);
  // The aliança page asks for a fresh start when it moves on to the second person.
  root.addEventListener('sizer:reset', restart);

  // ---- Panels, zoom and screen changes ----------------------------------------------------

  function showPanels(): void {
    const needsCalibration = method === 'ring' && (!calibration || calibrationStale);
    panels.calibrate.hidden = !needsCalibration;
    panels.ring.hidden = method !== 'ring' || needsCalibration;
    panels.finger.hidden = method !== 'finger';
    panels.typed.hidden = method !== 'typed';
    one<HTMLElement>('[data-stale-note]').hidden = !(needsCalibration && calibrationStale);
    if (needsCalibration) drawCalibration();
    else drawRing();
    update();
  }

  for (const input of all<HTMLInputElement>('input[name="method"]')) {
    input.addEventListener('change', () => {
      method = input.value as Method;
      showPanels();
    });
  }

  /**
   * Pinch-zoom changes the size of everything on screen, so the shapes stop being true to size.
   * Measured against the calibration's own zoom, or the resting zoom while calibrating.
   */
  function checkZoom(): void {
    const reference = calibration && !calibrationStale ? calibration.zoom : baseZoom;
    const zoomed = zoomMoved(reference, pageZoom());
    for (const note of all<HTMLElement>('[data-zoom-note]')) note.hidden = !zoomed;
  }
  window.visualViewport?.addEventListener('resize', checkZoom);

  /** Browser zoom or a move to another monitor invalidates the calibration. */
  function checkScreen(): void {
    if (calibration && !calibrationStale && !sameScreen(calibration.screen, currentScreen())) {
      calibrationStale = true;
      showPanels();
    } else if (!panels.calibrate.hidden) {
      // A wider or narrower window can change the card's orientation and the slider's limit.
      drawCalibration();
    }
  }
  window.addEventListener('resize', checkScreen);

  // A shared link (?c=56.0) opens straight on its result.
  const shared = Number(new URL(location.href).searchParams.get('c'));
  if (isPlausibleCircumference(shared)) {
    method = 'typed';
    root.querySelector<HTMLInputElement>('input[name="method"][value="typed"]')!.checked = true;
    root.querySelector<HTMLInputElement>(
      'input[name="typed-kind"][value="circumference"]',
    )!.checked = true;
    typedInput.value = format(shared);
  }
  const calInput = root.querySelector<HTMLInputElement>(
    `input[name="cal-method"][value="${calMethod}"]`,
  );
  if (calInput) calInput.checked = true;

  showPanels();
  checkZoom();
  return showPanels;
}
