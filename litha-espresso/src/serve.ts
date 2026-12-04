import type { LithaColors } from './colors';
import { DRINKS, type DrinkName } from './drinks';
import { cupIconHtml } from './icon';
import { ICON_VIEW, MACHINE_W, READY_SCALE, TOP_VIEW, surfacePoint } from './template';

// Cadrage de l'icône de tasse dans le repère de la machine : sert à poser
// l'icône exactement sur la tasse de la machine au départ.
const { x: ICON_X, y: ICON_Y, w: ICON_W, h: ICON_H } = ICON_VIEW;
// Hauteur du pied de la tasse dans l'icône, en proportion.
const CUP_FOOT = 0.93;
// Part du comptoir occupée par son dessus (le reste est la façade).
const COUNTER_TOP = 0.34;

// Chronologie du service (ms depuis le clic sur « Déguster »).
const FLIGHT = { delay: 150, duration: 1000 };
const LANDED = FLIGHT.delay + FLIGHT.duration;
const JUG = {
  enter: LANDED,
  tilt: LANDED + 450,
  pour: LANDED + 750,
  stop: LANDED + 2000,
  untilt: LANDED + 2100,
  exit: LANDED + 2400,
};
// Bec de la cruche, en proportion de son dessin (60 × 70).
const SPOUT = { x: 3 / 60, y: 4.8 / 70 };

export interface ServeOptions {
  drink: DrinkName;
  colors?: LithaColors;
  message: string;
  reduced: boolean;
}

function place(el: HTMLElement, left: number, top: number, width: number, height = width): void {
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
}

// Pot à lait en inox, gravé du logo Litha.
const JUG_SVG = `
<svg viewBox="0 0 60 70" aria-hidden="true" focusable="false">
  <defs>
    <linearGradient id="litha-jug-steel" x1="0" x2="1">
      <stop offset="0" stop-color="#6f7776"/>
      <stop offset=".22" stop-color="#f2f4f4"/>
      <stop offset=".5" stop-color="#b4bbba"/>
      <stop offset=".78" stop-color="#e3e7e6"/>
      <stop offset="1" stop-color="#5f6766"/>
    </linearGradient>
  </defs>
  <path d="M47 22C60 22 61 46 49 51" fill="none" stroke="url(#litha-jug-steel)" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M16 12H46L50 61Q50 66 45 66H15Q10 66 10 61Z" fill="url(#litha-jug-steel)"/>
  <path d="M16 12L3 5.6Q1.8 4.6 3.4 4.1L19 9Z" fill="url(#litha-jug-steel)"/>
  <ellipse cx="31" cy="12" rx="15" ry="2.2" fill="#eef1f0" stroke="#7d8584" stroke-width=".6"/>
  <path d="M19 17V61" stroke="#fff" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round"/>
  <text class="litha-jug-logo" x="31" y="44" text-anchor="middle">Litha</text>
</svg>`;

/**
 * Scène finale : la machine s'efface, un comptoir en bois monte du bas de la page
 * et la tasse vient s'y poser, sur une serviette Litha, à côté d'un carré de chocolat.
 * Pour l'espresso et le café long, une cruche verse ensuite un cœur de crème.
 * Renvoie la durée de la scène et l'instant où la tasse touche le comptoir (ms).
 */
export interface ServeScene {
  /** Durée totale de la scène (ms). */
  duration: number;
  /** Instant où la tasse touche le comptoir (ms). */
  landed: number;
  /** Plongée dans la tasse : instant de départ et centre de la surface du liquide (px). Absente sans animation. */
  dive?: { at: number; x: number; y: number; rx: number; ry: number };
}

export function serveCup(root: HTMLElement, opts: ServeOptions): ServeScene {
  const doc = root.ownerDocument;
  const win = doc.defaultView ?? window;
  const drink = DRINKS[opts.drink];
  const withArt = Boolean(drink.latteArt);
  const dialog = root.querySelector<HTMLElement>('.litha-dialog');
  const machine = root.querySelector<SVGSVGElement>('.litha-svg');
  const from = machine?.getBoundingClientRect();
  const unit = from ? from.width / MACHINE_W : 1;

  const layer = doc.createElement('div');
  layer.className = 'litha-serve';
  layer.setAttribute('aria-hidden', 'true');
  layer.innerHTML = `
  <div class="litha-counter">
    <div class="litha-counter-top"></div>
    <div class="litha-counter-edge"></div>
    <div class="litha-counter-front"></div>
  </div>
  <div class="litha-napkin"><span>Litha</span></div>
  <div class="litha-chocolate"></div>
  <div class="litha-cup-shadow"></div>
  <div class="litha-served-cup">${cupIconHtml(opts.drink, opts.colors, { view: TOP_VIEW, art: withArt })}</div>
  ${withArt ? `<div class="litha-pour"></div><div class="litha-jug">${JUG_SVG}</div>` : ''}
  <p class="litha-served-message"></p>`;
  const message = layer.querySelector<HTMLElement>('.litha-served-message')!;
  message.textContent = opts.message;
  root.appendChild(layer);

  // Mise en place finale, calculée sur la taille de l'écran.
  const vw = win.innerWidth;
  const vh = win.innerHeight;
  const counterH = layer.querySelector<HTMLElement>('.litha-counter')!.offsetHeight || vh * 0.34;
  const surfaceY = vh - counterH + counterH * COUNTER_TOP * 0.6;
  const width = Math.min(220, vw * 0.44, counterH * 1.05);
  const height = (width * ICON_H) / ICON_W;
  const left = vw / 2 - width / 2;
  const top = surfaceY - height * CUP_FOOT;

  const cup = layer.querySelector<HTMLElement>('.litha-served-cup')!;
  place(cup, left, top, width, height);
  const napkin = width * 1.1;
  place(layer.querySelector<HTMLElement>('.litha-napkin')!, vw / 2 - napkin / 2, surfaceY - napkin / 2, napkin);
  const chocolate = width * 0.24;
  place(
    layer.querySelector<HTMLElement>('.litha-chocolate')!,
    vw / 2 + width * 0.62,
    surfaceY - chocolate / 2 + width * 0.04,
    chocolate,
  );
  const shadowW = width * 0.9;
  place(layer.querySelector<HTMLElement>('.litha-cup-shadow')!, vw / 2 - shadowW / 2, surfaceY - shadowW * 0.1, shadowW, shadowW * 0.22);
  message.style.top = `${Math.max(16, top - 12)}px`;

  // La tasse de la machine est remplacée par sa copie, posée exactement au même endroit.
  machine?.querySelector<SVGGElement>('.litha-cup')?.style.setProperty('visibility', 'hidden');

  const animated = !opts.reduced && typeof cup.animate === 'function' && from !== undefined;
  if (animated && from && dialog) {
    const scale = (ICON_W * unit) / width;
    const dx = from.left + ICON_X * unit - left;
    const dy = from.top + ICON_Y * unit - top;
    cup.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${scale})` },
        { transform: 'translate(0, -18px) scale(1.02)', offset: 0.8 },
        { transform: 'none' },
      ],
      { ...FLIGHT, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' },
    );
    dialog.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(-40px) scale(.96)' },
      ],
      { duration: 450, easing: 'ease-in', fill: 'forwards' },
    );
  } else if (dialog) {
    dialog.style.opacity = '0';
  }

  // Centre de la surface du liquide dans la tasse servie (px).
  const surface = surfacePoint(drink);
  const liquidX = left + ((surface.x - ICON_X) / ICON_W) * width;
  const liquidY = top + ((surface.y - ICON_Y) / ICON_H) * height;
  const icon = cup.querySelector<HTMLElement>('.litha-icon');
  if (withArt && icon) {
    if (animated) {
      pourWithJug(layer, icon, { x: liquidX, y: liquidY, width });
      message.style.transitionDelay = `${JUG.untilt / 1000}s`;
    } else {
      icon.classList.add('litha-poured');
    }
  }

  // Laisse le navigateur placer le comptoir hors écran avant de le faire monter.
  win.setTimeout(() => layer.classList.add('litha-serve-in'), 20);
  if (!animated) return { duration: 1400, landed: 0 };
  return {
    duration: withArt ? JUG.exit + 1400 : 2700,
    landed: LANDED,
    // On laisse le temps d'admirer la tasse (et le cœur) avant de plonger dedans.
    dive: {
      at: withArt ? JUG.exit + 700 : LANDED + 1300,
      x: liquidX,
      y: liquidY,
      // Ellipse de la surface dans la tasse servie (vue d'un peu plus haut, tasse grossie).
      rx: ((drink.width / 2) * width * READY_SCALE) / ICON_W,
      ry: (TOP_VIEW.surface * width * READY_SCALE) / ICON_W,
    },
  };
}

// La cruche arrive au-dessus de la tasse, s'incline, verse la crème (le cœur se
// forme à la surface), se redresse puis repart.
function pourWithJug(layer: HTMLElement, icon: HTMLElement, surface: { x: number; y: number; width: number }): void {
  const jug = layer.querySelector<HTMLElement>('.litha-jug')!;
  const stream = layer.querySelector<HTMLElement>('.litha-pour')!;
  const size = surface.width * 0.6;
  const tipX = surface.x + surface.width * 0.02;
  const tipY = surface.y - surface.width * 0.5;
  place(jug, tipX - SPOUT.x * size, tipY - SPOUT.y * size * (70 / 60), size, size * (70 / 60));
  jug.style.transformOrigin = `${SPOUT.x * 100}% ${SPOUT.y * 100}%`;
  place(stream, tipX - 2, tipY, 4, surface.y - tipY);

  const hold = { fill: 'forwards' as const, easing: 'cubic-bezier(.4,0,.2,1)' };
  jug.animate(
    [
      { opacity: 0, transform: 'translate(90px, -70px) rotate(-12deg)' },
      { opacity: 1, transform: 'rotate(-15deg)' },
    ],
    { ...hold, delay: JUG.enter, duration: 450 },
  );
  jug.animate([{ transform: 'rotate(-15deg)' }, { transform: 'rotate(-44deg)' }], {
    ...hold,
    delay: JUG.tilt,
    duration: 320,
  });
  stream.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], {
    ...hold,
    delay: JUG.pour,
    duration: 180,
  });
  stream.animate(
    [
      { transformOrigin: '50% 100%', transform: 'scaleY(1)' },
      { transformOrigin: '50% 100%', transform: 'scaleY(0)' },
    ],
    { ...hold, delay: JUG.stop, duration: 200 },
  );
  jug.animate([{ transform: 'rotate(-44deg)' }, { transform: 'rotate(-10deg)' }], {
    ...hold,
    delay: JUG.untilt,
    duration: 300,
  });
  jug.animate(
    [
      { opacity: 1, transform: 'rotate(-10deg)' },
      { opacity: 0, transform: 'translate(90px, -60px) rotate(-6deg)' },
    ],
    { ...hold, delay: JUG.exit, duration: 400 },
  );
  // Le cœur se forme dès que la crème touche la surface.
  layer.ownerDocument.defaultView?.setTimeout(() => icon.classList.add('litha-poured'), JUG.pour + 80);
}

/** Durée de la plongée : la caméra descend dans la tasse jusqu'à ce que la boisson remplisse l'écran. */
export const DIVE_MS = 1400;
/** Moment de la plongée (en proportion) où la crème remplit tout l'écran. */
const DIVE_COVERED = 0.55;
/** Instant (ms) où l'écran est entièrement couvert par la crème : on peut changer de page. */
export const DIVE_COVERED_MS = Math.round(DIVE_MS * (DIVE_COVERED + 0.02));
// Part opaque de la crème (le reste est un bord doux).
const OPAQUE = 0.8;

/**
 * Plongée dans la tasse : une crème texturée est posée exactement sur la surface du
 * liquide, puis toute la scène (tasse comprise) grossit vers elle jusqu'à ce qu'elle
 * remplisse l'écran. La crème reste toujours dans la tasse, comme une vraie caméra.
 */
export function diveIntoCup(root: HTMLElement, dive: NonNullable<ServeScene['dive']>): void {
  const doc = root.ownerDocument;
  const win = doc.defaultView ?? window;
  const layer = root.querySelector<HTMLElement>('.litha-serve');
  if (!layer) return;
  const { x, y, rx, ry } = dive;
  // Zoom final : la partie opaque de l'ellipse couvre l'écran, coins compris.
  const coverX = Math.max(x, win.innerWidth - x);
  const coverY = Math.max(y, win.innerHeight - y);
  const zoom = Math.hypot(coverX / rx, coverY / ry) / OPAQUE;

  const liquid = doc.createElement('div');
  liquid.className = 'litha-dive';
  liquid.style.left = `${x - rx}px`;
  liquid.style.top = `${y - ry}px`;
  liquid.style.width = `${rx * 2}px`;
  liquid.style.height = `${ry * 2}px`;
  layer.appendChild(liquid);
  root.classList.add('litha-diving');
  // Le message s'efface tout de suite (son délai d'apparition ne doit pas retarder sa disparition).
  const message = root.querySelector<HTMLElement>('.litha-served-message');
  if (message) message.style.transitionDelay = '0s';

  // Voile de crème plein écran, non zoomé, placé sous la scène : invisible tant que la crème
  // zoomée couvre l'écran, il garantit que la page d'origine est cachée au moment du
  // changement, même si le navigateur n'affiche pas un calque aussi agrandi (Firefox).
  const veil = doc.createElement('div');
  veil.className = 'litha-dive litha-veil';
  root.insertBefore(veil, layer);
  veil.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: DIVE_MS * 0.15,
    delay: DIVE_MS * (DIVE_COVERED - 0.15),
    easing: 'ease-in',
    fill: 'both',
  });

  // La crème texturée prend le relais une fois la caméra proche : on voit encore le cœur au début.
  liquid.animate([{ opacity: 0 }, { opacity: 1 }], {
    duration: DIVE_MS * 0.25,
    delay: DIVE_MS * 0.22,
    easing: 'ease-in-out',
    fill: 'both',
  });
  // Étapes en progression géométrique : la vitesse de zoom paraît constante. La crème
  // remplit l'écran à DIVE_COVERED, puis la caméra continue de descendre doucement.
  layer.style.transformOrigin = `${x}px ${y}px`;
  layer.animate(
    [
      { transform: 'none', easing: 'ease-in' },
      { transform: `scale(${zoom ** 0.15})`, offset: 0.2 },
      { transform: `scale(${zoom ** 0.5})`, offset: 0.38 },
      { transform: `scale(${zoom})`, offset: DIVE_COVERED },
      { transform: `scale(${zoom * 1.2})` },
    ],
    { duration: DIVE_MS, fill: 'forwards' },
  );
}

/** Durée du fondu final, pendant que la caméra continue de descendre dans la tasse. */
export const DIVE_FADE_MS = 600;

/**
 * Fondu de fin de plongée : toute la scène s'efface sur la nouvelle page pendant que
 * la caméra continue de descendre. Lancé une fois la nouvelle page affichée.
 */
export function fadeDuringDive(root: HTMLElement): void {
  root.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: DIVE_FADE_MS,
    easing: 'ease-in-out',
    fill: 'forwards',
  });
}
