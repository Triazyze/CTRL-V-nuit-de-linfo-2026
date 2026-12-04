import type { Drink } from './drinks';

// Dimensions du dessin de la machine (unités SVG).
export const MACHINE_W = 200;
export const MACHINE_H = 256;
// Bas intérieur du verre, posé sur l'égouttoir.
const CUP_BOTTOM = 226;
const CENTER = 100;
// Bec double : un filet de café par sortie.
const SPOUTS = [91, 109];
const SPOUT_END = 153;
// Rayon du disque (vue de dessus) dans lequel le cœur de crème est dessiné.
const ART_R = 13;

/**
 * Perspective du verre : demi-hauteur des ellipses du rebord et de la surface.
 * Dans la machine, on voit le verre presque de face ; sur le comptoir, d'un peu
 * plus haut, pour bien voir la surface et le cœur de crème.
 */
export interface View {
  rim: number;
  surface: number;
}
export const SIDE_VIEW: View = { rim: 4, surface: 6 };
export const TOP_VIEW: View = { rim: 8, surface: 11 };

/** Écran tactile de la machine, où s'affiche le menu des boissons. */
export const SCREEN = { x: 50, y: 40, w: 100, h: 72 };

/** Cadrages de la caméra : [x, y, largeur, hauteur] dans le repère de la machine. */
export const SHOTS = {
  menu: [SCREEN.x - 3, SCREEN.y - 3, SCREEN.w + 6, SCREEN.h + 6],
  full: [-8, -4, MACHINE_W + 16, MACHINE_H + 8],
  pour: [36, 132, 128, 112],
} as const;
export type Shot = keyof typeof SHOTS;

/** Cadrage de l'icône de tasse dans le repère de la machine (voir cupSvg). */
export const ICON_VIEW = { x: CENTER - 45, y: CUP_BOTTOM - 92, w: 90, h: 100 };
/** Grossissement de la tasse quand la boisson est prête (voir `.litha-ready .litha-cup`). */
export const READY_SCALE = 1.1;

/** Centre de la surface du liquide quand la boisson est prête, dans le repère de la machine. */
export function surfacePoint(drink: Drink): { x: number; y: number } {
  const y = CUP_BOTTOM - drink.height * drink.maxFill;
  return { x: CENTER, y: CUP_BOTTOM - (CUP_BOTTOM - y) * READY_SCALE };
}

type IdFn = (name: string) => string;

// Grains du réservoir, disposés en quinconce. Positions fixes : rendu identique à chaque ouverture.
function beans(): string {
  let out = '';
  for (let row = 0; row < 5; row++) {
    const y = 31 - row * 4;
    for (let col = 0; col < 8; col++) {
      const x = 69 + col * 8.5 + (row % 2) * 4;
      const angle = ((row * 8 + col) * 47) % 180;
      out += `<g transform="translate(${x} ${y}) rotate(${angle})"><ellipse rx="3.6" ry="2.5"/><path d="M-2.6 0q2.6-1.4 5.2 0"/></g>`;
    }
  }
  return out;
}

// Dégradés du liquide : uniquement des voiles noirs ou blancs posés sur la couleur
// de base, pour fonctionner avec n'importe quelle boisson ou couleur personnalisée.
function liquidDefs(id: IdFn): string {
  return `
    <linearGradient id="${id('volume')}" x1="0" x2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".4"/>
      <stop offset=".14" stop-color="#000" stop-opacity=".08"/>
      <stop offset=".32" stop-color="#fff" stop-opacity=".14"/>
      <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
      <stop offset=".84" stop-color="#000" stop-opacity=".12"/>
      <stop offset="1" stop-color="#000" stop-opacity=".45"/>
    </linearGradient>
    <linearGradient id="${id('deep')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".35"/>
    </linearGradient>
    <linearGradient id="${id('crema')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".3"/>
      <stop offset=".6" stop-color="#000" stop-opacity=".05"/>
      <stop offset="1" stop-color="#5a2a0e" stop-opacity=".45"/>
    </linearGradient>
    <radialGradient id="${id('sheen')}" cx=".38" cy=".35" r=".7">
      <stop offset="0" stop-color="#fff" stop-opacity=".5"/>
      <stop offset=".45" stop-color="#fff" stop-opacity=".08"/>
      <stop offset="1" stop-color="#000" stop-opacity=".18"/>
    </radialGradient>
    <filter id="${id('soft')}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation=".35"/></filter>
    <filter id="${id('blur')}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation=".9"/></filter>`;
}

// Cœur aux lobes arrondis, centré sur l'origine (environ 12 × 10 unités).
const HEART =
  'M0 4.2C-1.2 3-6.6.2-6.2-3.2C-5.8-6.4-1.8-6.6 0-3.6C1.8-6.6 5.8-6.4 6.2-3.2C6.6.2 1.2 3 0 4.2Z';

// Projette un dessin vu de dessus (disque de rayon ART_R) sur l'ellipse de la surface.
function onSurface(w: number, surface: number, view: View, id: IdFn, content: string): string {
  const sx = (w / 2 - 1) / ART_R;
  const sy = (view.surface - 0.4) / ART_R;
  return `<g clip-path="url(#${id('surface')})"><g transform="translate(${CENTER} ${surface}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})">${content}</g></g>`;
}

// Crème tigrée d'un espresso : mouchetures plus sombres, aux bords flous.
function cremaFlecks(id: IdFn): string {
  return `<g class="litha-flecks" filter="url(#${id('blur')})">${[
    [-8, -2, 1.8],
    [8, 2, 1.5],
    [-4, 7, 1.3],
    [4, -8, 1.4],
    [10, -5, 1.1],
    [-10, 4, 1.2],
  ]
    .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r}"/>`)
    .join('')}</g>`;
}

// Cœur de crème versé à la cruche : couches emboîtées, puis le trait final du versage.
function pouredHeart(): string {
  return `<g class="litha-art">
      <g class="litha-art-heart">
        <path d="${HEART}" transform="translate(0 1) scale(1.4)" fill="#fbf4e8"/>
        <path d="${HEART}" transform="translate(0 .5) scale(1.02)" fill="none" stroke="#d9b68c" stroke-width=".6" opacity=".75"/>
        <path d="${HEART}" transform="translate(0 -.1) scale(.64)" fill="none" stroke="#d9b68c" stroke-width=".7" opacity=".65"/>
      </g>
      <path class="litha-art-line" d="M0-5.5V9.5" pathLength="1"/>
    </g>`;
}

/** Contour du verre : flancs droits et fond arrondi, qui suit la perspective. */
function glassPath(x: number, w: number, top: number, view: View, closed: boolean): string {
  const b = view.rim * 0.9;
  const path = `M${x} ${top}V${CUP_BOTTOM - b}A${w / 2} ${b} 0 0 0 ${x + w} ${CUP_BOTTOM - b}V${top}`;
  return closed ? `${path}Z` : path;
}

// Le verre et sa boisson. Partagé entre la machine et les icônes de boisson.
function cupGroup(drink: Drink, id: IdFn, view: View, art: boolean): string {
  const { width: w, height: h, foam } = drink;
  const x = CENTER - w / 2;
  const top = CUP_BOTTOM - h;
  const liquidH = h * drink.maxFill;
  const surface = CUP_BOTTOM - liquidH;
  const surfaceClass = foam > 0 ? 'litha-surface litha-surface-foam' : 'litha-surface';
  const bodyH = liquidH + view.surface;
  const band = drink.band;
  const r = view.rim;
  const saucerRy = 4 * (r / SIDE_VIEW.rim);

  return `
  <g class="litha-cup">
    ${drink.saucer ? `<ellipse class="litha-saucer" cx="${CENTER}" cy="${CUP_BOTTOM + 1}" rx="${w / 2 + 11}" ry="${saucerRy}"/>
    <ellipse class="litha-saucer-well" cx="${CENTER}" cy="${CUP_BOTTOM}" rx="${w / 2 + 3}" ry="${saucerRy * 0.6}"/>` : ''}
    <path class="litha-glass" d="${glassPath(x, w, top, view, true)}"/>
    <g clip-path="url(#${id('glass')})">
      <g class="litha-liquid">
        <rect class="litha-coffee" x="${x}" y="${surface}" width="${w}" height="${bodyH}"/>
        <rect x="${x}" y="${surface}" width="${w}" height="${bodyH}" fill="url(#${id('deep')})"/>
        ${band ? `<rect x="${x}" y="${surface + foam - 1}" width="${w}" height="${band.height + 2}" fill="${band.color}" opacity=".9"/>` : ''}
        ${foam > 0 ? `<rect class="litha-foam" x="${x}" y="${surface}" width="${w}" height="${foam}"/>
        <rect x="${x}" y="${surface}" width="${w}" height="${foam + 1.5}" fill="url(#${id('crema')})"/>` : ''}
        <rect x="${x}" y="${surface}" width="${w}" height="${bodyH}" fill="url(#${id('volume')})"/>
        <ellipse class="${surfaceClass}" cx="${CENTER}" cy="${surface}" rx="${w / 2}" ry="${view.surface}"/>
        ${drink.latteArt ? onSurface(w, surface, view, id, cremaFlecks(id)) : ''}
        <ellipse class="litha-sheen" cx="${CENTER}" cy="${surface}" rx="${w / 2}" ry="${view.surface}" fill="url(#${id('sheen')})"/>
        <ellipse class="litha-ripple" cx="${CENTER}" cy="${surface}" rx="${w / 2 - 4}" ry="${view.surface - 1.5}"/>
        <ellipse class="litha-ripple" cx="${CENTER}" cy="${surface}" rx="${w / 2 - 4}" ry="${view.surface - 1.5}"/>
        ${foam > 0 ? `<g class="litha-bubbles"><circle cx="${CENTER - 9}" cy="${surface - 0.5}" r=".9"/><circle cx="${CENTER + 5}" cy="${surface + 0.8}" r=".7"/><circle cx="${CENTER + 12}" cy="${surface - 0.3}" r=".8"/></g>` : ''}
        ${art && drink.latteArt ? onSurface(w, surface, view, id, pouredHeart()) : ''}
      </g>
      <!-- Verre épais : fond et réfraction sur le bord droit -->
      <ellipse class="litha-glass-base" cx="${CENTER}" cy="${CUP_BOTTOM - r * 0.9}" rx="${w / 2 - 1}" ry="${r * 0.9}"/>
      <rect class="litha-refraction" x="${x + w - 6}" y="${top}" width="3" height="${h}"/>
    </g>
    <path class="litha-glass-line" d="${glassPath(x, w, top, view, false)}"/>
    <ellipse class="litha-rim" cx="${CENTER}" cy="${top}" rx="${w / 2}" ry="${r}"/>
    <rect class="litha-shine" x="${x + 4}" y="${top + r + 1}" width="3" height="${h - r - 10}" rx="1.5"/>
    ${drink.handle ? `<path class="litha-handle" d="M${x + w} ${top + 7}c11 0 11 17 0 17"/>` : ''}
    <g class="litha-overflow">
      <rect x="${x - 3}" y="${top}" width="3" height="${h}" rx="1.5"/>
      <rect x="${x + w}" y="${top + 6}" width="3" height="${h - 6}" rx="1.5"/>
    </g>
    <g class="litha-steam">
      <path d="M${CENTER - 8} ${top - 6}q-5-8 0-16t0-16"/>
      <path d="M${CENTER} ${top - 4}q-5-8 0-16t0-16"/>
      <path d="M${CENTER + 8} ${top - 6}q-5-8 0-16t0-16"/>
    </g>
  </g>`;
}

function cupClips(drink: Drink, id: IdFn, view: View): string {
  const x = CENTER - drink.width / 2;
  const top = CUP_BOTTOM - drink.height;
  const surface = CUP_BOTTOM - drink.height * drink.maxFill;
  // Le haut du découpage remonte au-dessus du rebord pour laisser voir la surface à ras bord.
  return `<clipPath id="${id('glass')}"><path d="${glassPath(x, drink.width, top - view.surface - 2, view, true)}"/></clipPath>
    <clipPath id="${id('surface')}"><ellipse cx="${CENTER}" cy="${surface}" rx="${drink.width / 2 - 0.5}" ry="${view.surface - 0.3}"/></clipPath>`;
}

function cupHeight(drink: Drink, view: View): number {
  return drink.height * drink.maxFill + view.surface + 2;
}

export interface CupOptions {
  /** Perspective du verre. Défaut : vue de face, comme dans la machine. */
  view?: View;
  /** Ajoute le cœur de crème (révélé par la classe `litha-poured`). */
  art?: boolean;
}

/** La tasse seule, boisson prête : même dessin que dans la machine. */
export function cupSvg(drink: Drink, uid: string, options: CupOptions = {}): string {
  const id: IdFn = (name) => `litha-${name}-${uid}`;
  const view = options.view ?? SIDE_VIEW;
  const v = ICON_VIEW;
  // Cadrage identique pour toutes les boissons : les tailles restent comparables.
  return `
<svg class="litha-icon-svg" viewBox="${v.x} ${v.y} ${v.w} ${v.h}" aria-hidden="true" focusable="false"
  style="--litha-cup-h:${cupHeight(drink, view)}px">
  <defs>${liquidDefs(id)}${cupClips(drink, id, view)}</defs>
  ${cupGroup(drink, id, view, options.art ?? false)}
</svg>`;
}

// Filet de café : épais au bec, plus fin en bas, traversé de reflets qui descendent.
// Une goutte tombe de chaque bec quand la préparation s'arrête.
function streams(): string {
  return SPOUTS.map(
    (sx) => `
  <g class="litha-stream-g">
    <path class="litha-stream-body" d="M${sx - 1.5} ${SPOUT_END}L${sx + 1.5} ${SPOUT_END}L${sx + 0.8} ${CUP_BOTTOM}L${sx - 0.8} ${CUP_BOTTOM}Z"/>
    <line class="litha-stream" x1="${sx}" y1="${SPOUT_END}" x2="${sx}" y2="${CUP_BOTTOM}"/>
  </g>
  <ellipse class="litha-drip" cx="${sx}" cy="${SPOUT_END + 1.5}" rx="1.1" ry="1.5"/>`,
  ).join('');
}

export function machineSvg(drink: Drink, uid: string): string {
  const id: IdFn = (name) => `litha-${name}-${uid}`;
  const s = SCREEN;
  const view = SIDE_VIEW;

  return `
<svg class="litha-svg" viewBox="0 0 ${MACHINE_W} ${MACHINE_H}" aria-hidden="true" focusable="false"
  style="--litha-cup-h:${cupHeight(drink, view)}px">
  <defs>
    <linearGradient id="${id('shade')}" x1="0" x2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".32"/>
      <stop offset=".28" stop-color="#fff" stop-opacity=".14"/>
      <stop offset=".6" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".38"/>
    </linearGradient>
    <linearGradient id="${id('metal')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#8a9190"/>
      <stop offset=".35" stop-color="#d9dddc"/>
      <stop offset=".55" stop-color="#6c7372"/>
      <stop offset="1" stop-color="#2a2f2e"/>
    </linearGradient>
    <linearGradient id="${id('chrome')}" x1="0" x2="1">
      <stop offset="0" stop-color="#5d6463"/>
      <stop offset=".3" stop-color="#e6e9e8"/>
      <stop offset=".65" stop-color="#9aa1a0"/>
      <stop offset="1" stop-color="#4b5150"/>
    </linearGradient>
    <linearGradient id="${id('screen')}" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#1d2a26"/>
      <stop offset="1" stop-color="#0a100e"/>
    </linearGradient>
    <linearGradient id="${id('depth')}" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".25"/>
      <stop offset=".3" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".3"/>
    </linearGradient>
    <!-- Métal brossé : fines stries horizontales -->
    <pattern id="${id('brushed')}" width="6" height="1.2" patternUnits="userSpaceOnUse">
      <rect width="6" height=".5" fill="#fff" opacity=".12"/>
    </pattern>
    <!-- Grille de l'égouttoir : trous en quinconce -->
    <pattern id="${id('holes')}" width="5" height="4" patternUnits="userSpaceOnUse">
      <circle cx="1.5" cy="2" r=".9" fill="#090c0b"/><circle cx="4" cy="0" r=".9" fill="#090c0b"/><circle cx="4" cy="4" r=".9" fill="#090c0b"/>
    </pattern>
    <filter id="${id('glow')}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter>
    ${liquidDefs(id)}
    <clipPath id="${id('hopper')}"><path d="M66 10H134L128 33H72Z"/></clipPath>
    ${cupClips(drink, id, view)}
  </defs>

  <ellipse class="litha-shadow" cx="${CENTER}" cy="${MACHINE_H - 7}" rx="78" ry="6"/>

  <g class="litha-machine">
    <!-- Réservoir à grains : le niveau baisse au fil de la préparation -->
    <path class="litha-hopper" d="M66 10H134L128 33H72Z"/>
    <g clip-path="url(#${id('hopper')})">
      <g class="litha-beans-level"><g class="litha-beans">${beans()}</g></g>
    </g>
    <path class="litha-hopper-shine" d="M70 12H76L74 31H72Z"/>
    <rect x="62" y="4" width="76" height="7" rx="3.5" fill="url(#${id('metal')})"/>

    <rect class="litha-body" x="32" y="30" width="136" height="214" rx="18"/>
    <rect x="32" y="30" width="136" height="214" rx="18" fill="url(#${id('shade')})"/>
    <!-- Arête biseautée : la lumière accroche le bord de la carrosserie -->
    <rect x="33.5" y="31.5" width="133" height="211" rx="16.5" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.2"/>
    <rect class="litha-highlight" x="44" y="33" width="112" height="3" rx="1.5"/>
    <rect x="32" y="234" width="136" height="10" rx="4" fill="url(#${id('chrome')})"/>

    <!-- Écran tactile : menu des boissons, puis suivi de la préparation -->
    <rect class="litha-screen-glow" x="${s.x - 2}" y="${s.y - 2}" width="${s.w + 4}" height="${s.h + 4}" rx="10" filter="url(#${id('glow')})"/>
    <rect x="${s.x - 1.5}" y="${s.y - 1.5}" width="${s.w + 3}" height="${s.h + 3}" rx="9.5" fill="url(#${id('chrome')})"/>
    <rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="8" fill="url(#${id('screen')})"/>
    <path class="litha-screen-glare" d="M${s.x + 4} ${s.y + 3}H${s.x + 62}L${s.x + 44} ${s.y + s.h - 3}H${s.x + 4}Z"/>
    <g class="litha-screen-brew">
      <text class="litha-brand" x="100" y="${s.y + 24}" text-anchor="middle">Litha</text>
      <text class="litha-brand-sub" x="101" y="${s.y + 33}" text-anchor="middle">ESPRESSO</text>
      <text class="litha-screen-drink" x="100" y="${s.y + 50}" text-anchor="middle">${drink.label}</text>
      <rect class="litha-screen-track" x="${s.x + 14}" y="${s.y + 58}" width="${s.w - 28}" height="2.5" rx="1.25"/>
      <rect class="litha-screen-bar" x="${s.x + 14}" y="${s.y + 58}" width="${s.w - 28}" height="2.5" rx="1.25"/>
    </g>

    <circle cx="58" cy="124" r="4.6" fill="url(#${id('chrome')})"/>
    <circle class="litha-button" cx="58" cy="124" r="3.6"/>
    <circle cx="71" cy="124" r="4.6" fill="url(#${id('chrome')})"/>
    <circle class="litha-button" cx="71" cy="124" r="3.6"/>
    <circle class="litha-led" cx="142" cy="124" r="3.5"/>

    <rect class="litha-alcove" x="46" y="134" width="108" height="98" rx="12"/>
    <rect x="46" y="134" width="108" height="98" rx="12" fill="url(#${id('depth')})"/>
    <rect x="72" y="134" width="56" height="12" rx="4" fill="url(#${id('metal')})"/>
    <rect x="72" y="134" width="56" height="12" rx="4" fill="url(#${id('brushed')})"/>
    ${SPOUTS.map((sx) => `<rect x="${sx - 3}" y="145" width="6" height="${SPOUT_END - 145}" rx="2" fill="url(#${id('metal')})"/>`).join('')}
  </g>

  ${streams()}
  <rect x="48" y="${CUP_BOTTOM}" width="104" height="9" rx="3" fill="url(#${id('chrome')})"/>
  <rect x="52" y="${CUP_BOTTOM + 1}" width="96" height="5" rx="2" fill="url(#${id('holes')})"/>
  <ellipse class="litha-puddle" cx="${CENTER}" cy="${CUP_BOTTOM}" rx="32" ry="3"/>
  ${cupGroup(drink, id, view, false)}
</svg>`;
}
