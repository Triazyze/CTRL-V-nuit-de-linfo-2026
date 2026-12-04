import type { CSSProperties } from 'react';

/**
 * Décor 2031-2036 : le ciel en guerre.
 * Un abri en béton dont la baie blindée donne sur une ville en ruines, de nuit :
 * essaims de drones, projecteurs, fumée, explosions qui éclairent et secouent la salle.
 * Tout est généré (SVG + CSS), aucune image à charger.
 *
 * Couches, de l'arrière vers l'avant :
 *   mur en béton → paysage (ciel rougeoyant, projecteurs, ruines lointaines, explosions, fumée,
 *   drones, ruines proches) → grillage + adhésif anti-souffle + montants → sacs de sable → sol
 *   → gyrophare et panneau → éclair des explosions sur toute la salle
 */

/** Générateur pseudo-aléatoire à graine : les ruines sont identiques à chaque chargement. */
function aleatoire(graine: number) {
  let s = graine;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type Ruine = { forme: string; feux: { x: number; y: number }[]; trous: { x: number; y: number }[] };

/** Une rangée d'immeubles éventrés : sommet déchiqueté, fenêtres soufflées, quelques incendies. */
function genererRuines(graine: number, sol: number, hMin: number, hMax: number): Ruine[] {
  const r = aleatoire(graine);
  const ruines: Ruine[] = [];
  let x = -20;
  while (x < 1620) {
    const largeur = 50 + r() * 90;
    const hauteur = hMin + r() * (hMax - hMin);
    const haut = sol - hauteur;
    // sommet déchiqueté : quelques points de hauteurs différentes
    const pointsSommet: string[] = [];
    const nb = 2 + Math.floor(r() * 4);
    for (let i = 0; i <= nb; i++) {
      const px = x + (largeur * i) / nb;
      const py = haut + r() * hauteur * 0.35;
      pointsSommet.push(`${px.toFixed(0)},${py.toFixed(0)}`);
    }
    const forme = `${x.toFixed(0)},${sol} ${pointsSommet.join(' ')} ${(x + largeur).toFixed(0)},${sol}`;

    const trous: Ruine['trous'] = [];
    const feux: Ruine['feux'] = [];
    for (let fy = haut + hauteur * 0.4; fy < sol - 12; fy += 22) {
      for (let fx = x + 8; fx < x + largeur - 12; fx += 18) {
        const t = r();
        if (t < 0.05) feux.push({ x: fx, y: fy });
        else if (t < 0.4) trous.push({ x: fx, y: fy });
      }
    }
    ruines.push({ forme, feux, trous });
    x += largeur + r() * 14;
  }
  return ruines;
}

const RUINES_LOIN = genererRuines(31, 560, 80, 220);
const RUINES_PROCHES = genererRuines(2031, 640, 60, 170);

/** Explosions à l'horizon : [x, y, taille, décalage s]. La première est synchronisée avec l'éclair de la salle. */
const EXPLOSIONS = [
  [980, 540, 1.3, 0],
  [360, 550, 0.9, 3.2],
  [1380, 545, 0.7, 6.1],
] as const;

/** Colonnes de fumée : [x, y de départ]. */
const FUMEES = [
  [230, 520],
  [760, 500],
  [1240, 520],
] as const;

/** Essaim en V : positions de chaque drone dans la formation. */
const ESSAIM = [
  [0, 0],
  [34, -16],
  [34, 16],
  [68, -32],
  [68, 32],
  [102, -48],
  [102, 48],
] as const;

function Drone({ x, y, echelle = 1, delai = 0 }: { x: number; y: number; echelle?: number; delai?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      <g className="d2031__drone" style={{ animationDelay: `${delai}s` } as CSSProperties}>
        <line x1="-14" y1="-2" x2="14" y2="-2" stroke="#0b0808" strokeWidth="2" />
        <line x1="-14" y1="-2" x2="-14" y2="-5" stroke="#0b0808" strokeWidth="1.5" />
        <line x1="14" y1="-2" x2="14" y2="-5" stroke="#0b0808" strokeWidth="1.5" />
        <ellipse cx="-14" cy="-5.5" rx="7" ry="1.2" fill="#0b0808" opacity="0.7" />
        <ellipse cx="14" cy="-5.5" rx="7" ry="1.2" fill="#0b0808" opacity="0.7" />
        <ellipse cx="0" cy="0" rx="7" ry="3.2" fill="#0b0808" />
        <circle className="d2031__drone-feu" cx="0" cy="4" r="1.5" fill="#ff2a1a" />
      </g>
    </g>
  );
}

function Paysage() {
  return (
    <svg className="d2031__paysage" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="d2031-ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#141012" />
          <stop offset="0.55" stopColor="#3d1d17" />
          <stop offset="1" stopColor="#a8431c" />
        </linearGradient>
        <linearGradient id="d2031-projecteur" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#fff6d8" stopOpacity="0.45" />
          <stop offset="1" stopColor="#fff6d8" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="d2031-boule">
          <stop offset="0" stopColor="#fffbe6" />
          <stop offset="0.25" stopColor="#ffd34d" />
          <stop offset="0.55" stopColor="#ff7a1a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#b3240c" stopOpacity="0" />
        </radialGradient>
        <filter id="d2031-flou" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>

      <rect width="1600" height="700" fill="url(#d2031-ciel)" />

      {/* projecteurs de la défense anti-aérienne */}
      <polygon className="d2031__projecteur" points="414,560 426,560 500,0 340,0" fill="url(#d2031-projecteur)" />
      <polygon
        className="d2031__projecteur d2031__projecteur--2"
        points="1174,560 1186,560 1260,0 1100,0"
        fill="url(#d2031-projecteur)"
      />

      {/* ruines lointaines */}
      <g fill="#2a1916">
        {RUINES_LOIN.map((ru, i) => (
          <polygon key={i} points={ru.forme} />
        ))}
      </g>

      {/* explosions à l'horizon */}
      {EXPLOSIONS.map(([x, y, taille, decalage], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${taille})`}>
          <g className="d2031__explosion" style={{ animationDelay: `${decalage}s` } as CSSProperties}>
            <circle r="90" fill="url(#d2031-boule)" />
            <circle r="60" fill="none" stroke="#ffd34d" strokeWidth="3" className="d2031__onde" />
          </g>
        </g>
      ))}

      {/* fumée qui monte en continu */}
      <g filter="url(#d2031-flou)">
        {FUMEES.map(([x, y], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <circle
                key={n}
                className="d2031__fumee"
                r={26}
                fill="#2c2321"
                style={{ animationDelay: `${-n * 1.6 - i * 0.7}s` } as CSSProperties}
              />
            ))}
          </g>
        ))}
      </g>

      {/* essaim de drones en V, et trois gros drones dans l'autre sens */}
      <g className="d2031__essaim">
        {ESSAIM.map(([x, y], i) => (
          <Drone key={i} x={x} y={y} delai={i * 0.3} />
        ))}
      </g>
      <g className="d2031__essaim d2031__essaim--retour">
        <Drone x={0} y={0} echelle={1.8} />
        <Drone x={-90} y={30} echelle={1.8} delai={0.5} />
        <Drone x={-180} y={-10} echelle={1.8} delai={1} />
      </g>

      {/* ruines proches, fenêtres soufflées et incendies */}
      <g>
        {RUINES_PROCHES.map((ru, i) => (
          <g key={i}>
            <polygon points={ru.forme} fill="#120c0b" />
            {ru.trous.map((t, j) => (
              <rect key={j} x={t.x} y={t.y} width="8" height="11" fill="#3a1e16" />
            ))}
            {ru.feux.map((f, j) => (
              <rect
                key={j}
                className="d2031__incendie"
                x={f.x}
                y={f.y}
                width="8"
                height="11"
                fill="#ff8a1e"
                style={{ animationDelay: `${(j + i) * 0.37}s` } as CSSProperties}
              />
            ))}
          </g>
        ))}
      </g>
      <rect y="636" width="1600" height="64" fill="#0d0908" />
    </svg>
  );
}

export default function Decor2031() {
  return (
    <div className="d2031">
      <div className="d2031__fenetre">
        <Paysage />
        <div className="d2031__grillage" />
        <div className="d2031__vitre">
          {/* adhésif anti-souffle en croix sur chacun des 3 panneaux */}
          {[0, 1, 2].map((p) => (
            <span key={p} className="d2031__adhesif" style={{ left: `${p * 33.333}%` } as CSSProperties} />
          ))}
        </div>
      </div>

      <div className="d2031__sacs" />
      <div className="d2031__sol" />

      <div className="d2031__gyrophare">
        <span className="d2031__gyrophare-lampe" />
      </div>
      <div className="d2031__panneau">
        Abri anti-drones
        <small>Capacité 40 pers. · Silence obligatoire</small>
      </div>

      <div className="d2031__eclair" />
    </div>
  );
}
