import type { Drink } from './drinks';

// Bas intérieur du verre, posé sur l'égouttoir.
const CUP_BOTTOM = 196;
const CENTER = 100;

export function machineSvg(drink: Drink, uid: string): string {
  const { width: w, height: h, foam } = drink;
  const x = CENTER - w / 2;
  const top = CUP_BOTTOM - h;
  const liquidH = h * drink.maxFill;
  const clip = `litha-clip-${uid}`;

  return `
<svg class="litha-svg" viewBox="0 0 200 220" aria-hidden="true" focusable="false"
  style="--litha-cup-h:${liquidH}px">
  <defs>
    <clipPath id="${clip}"><rect x="${x}" y="${top}" width="${w}" height="${h}" rx="4"/></clipPath>
  </defs>
  <rect class="litha-body" x="30" y="8" width="140" height="118" rx="14"/>
  <rect class="litha-panel" x="44" y="22" width="112" height="34" rx="8"/>
  <text class="litha-brand" x="100" y="44" text-anchor="middle">LITHA</text>
  <circle class="litha-led" cx="148" cy="70" r="4"/>
  <rect class="litha-head" x="80" y="126" width="40" height="10" rx="3"/>
  <rect class="litha-head" x="94" y="136" width="12" height="6" rx="2"/>
  <line class="litha-stream" x1="${CENTER}" y1="142" x2="${CENTER}" y2="${CUP_BOTTOM}"/>
  <rect class="litha-tray" x="44" y="${CUP_BOTTOM}" width="112" height="8" rx="3"/>
  <ellipse class="litha-puddle" cx="${CENTER}" cy="${CUP_BOTTOM}" rx="30" ry="3"/>
  <g class="litha-cup">
    <g clip-path="url(#${clip})">
      <g class="litha-liquid">
        <rect class="litha-foam" x="${x}" y="${CUP_BOTTOM - liquidH}" width="${w}" height="${foam}"/>
        <rect class="litha-coffee" x="${x}" y="${CUP_BOTTOM - liquidH + foam}" width="${w}" height="${liquidH - foam}"/>
      </g>
    </g>
    <rect class="litha-glass" x="${x}" y="${top}" width="${w}" height="${h}" rx="4"/>
    <g class="litha-steam">
      <path d="M${CENTER - 8} ${top - 6} q-5 -8 0 -16 t0 -16"/>
      <path d="M${CENTER} ${top - 4} q-5 -8 0 -16 t0 -16"/>
      <path d="M${CENTER + 8} ${top - 6} q-5 -8 0 -16 t0 -16"/>
    </g>
  </g>
</svg>`;
}
