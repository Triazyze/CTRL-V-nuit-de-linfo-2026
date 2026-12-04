import type { CSSProperties } from 'react';

/**
 * Décor 2036-2041 : la grande sécheresse.
 * Une fenêtre aux stores à moitié baissés donne sur un désert brûlé par le réchauffement climatique.
 * Tout est généré (SVG + CSS), aucune image à charger.
 *
 * Couches, de l'arrière vers l'avant :
 *   mur → paysage (ciel, soleil, horizon qui ondule de chaleur, mirage, lac asséché, bateau échoué,
 *   arbre mort, panneau, virevoltant) → poussière → stores → vitre fêlée + montants → sol ensablé
 *   → afficheur de température → halo de chaleur sur toute la salle
 */

/** Générateur pseudo-aléatoire à graine : les fissures sont identiques à chaque chargement. */
function aleatoire(graine: number) {
  let s = graine;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Forme du lac asséché (sert aussi à découper les fissures). */
const LAC = 'M120 700 Q150 560 520 548 Q900 536 1240 552 Q1540 566 1580 700 Z';

/** Fissures de la terre craquelée : des lignes brisées, aplaties pour donner de la perspective. */
const FISSURES = (() => {
  const r = aleatoire(2036);
  return Array.from({ length: 40 }, () => {
    let x = 140 + r() * 1400;
    let y = 545 + r() * 150;
    let angle = r() * Math.PI * 2;
    const points = [[x, y]];
    const segments = 3 + Math.floor(r() * 4);
    for (let i = 0; i < segments; i++) {
      angle += (r() - 0.5) * 1.6;
      const longueur = 25 + r() * 50;
      x += Math.cos(angle) * longueur;
      y += Math.sin(angle) * longueur * 0.3;
      points.push([x, y]);
    }
    return {
      points: points.map(([px, py]) => `${px.toFixed(1)},${py.toFixed(1)}`).join(' '),
      epaisseur: 0.6 + ((points[0][1] - 545) / 150) * 1.8, // plus épais au premier plan
    };
  });
})();

/** Grains de poussière portés par le vent chaud : [hauteur %, taille px, durée s, décalage s]. */
const POUSSIERE = [
  [18, 3, 9, 0],
  [27, 2, 7, 2.5],
  [35, 4, 11, 5],
  [42, 2, 8, 1],
  [50, 3, 10, 6.5],
  [58, 2, 6.5, 3.5],
  [63, 5, 12, 8],
  [70, 3, 9.5, 4.2],
  [76, 2, 7.5, 0.8],
  [82, 4, 10.5, 7],
  [88, 3, 8.5, 2],
  [46, 2, 13, 9.5],
] as const;

function Paysage() {
  return (
    <svg className="d2036__paysage" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="d2036-ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d2692e" />
          <stop offset="0.45" stopColor="#f0ae62" />
          <stop offset="1" stopColor="#fde5b8" />
        </linearGradient>
        <radialGradient id="d2036-soleil">
          <stop offset="0" stopColor="#fffdf2" />
          <stop offset="0.22" stopColor="#fff1bd" />
          <stop offset="0.5" stopColor="#ffc46b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff8a2a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="d2036-dune-loin" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e6a965" />
          <stop offset="1" stopColor="#d18c4c" />
        </linearGradient>
        <linearGradient id="d2036-dune-proche" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dda262" />
          <stop offset="1" stopColor="#b5763b" />
        </linearGradient>
        <linearGradient id="d2036-lac" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efd9ae" />
          <stop offset="1" stopColor="#d2a874" />
        </linearGradient>
        <radialGradient id="d2036-mirage">
          <stop offset="0" stopColor="#f4fbff" stopOpacity="0.9" />
          <stop offset="0.6" stopColor="#cfe8ef" stopOpacity="0.45" />
          <stop offset="1" stopColor="#cfe8ef" stopOpacity="0" />
        </radialGradient>
        {/* L'air chaud fait onduler l'horizon */}
        <filter id="d2036-chaleur" x="-5%" y="-20%" width="110%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.004 0.06" numOctaves="1" seed="3" result="bruit">
            <animate
              attributeName="baseFrequency"
              dur="7s"
              values="0.004 0.06;0.004 0.08;0.004 0.06"
              repeatCount="indefinite"
            />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="bruit" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <clipPath id="d2036-lac-forme">
          <path d={LAC} />
        </clipPath>
      </defs>

      {/* ciel et soleil écrasant */}
      <rect width="1600" height="700" fill="url(#d2036-ciel)" />
      <circle className="d2036__halo" cx="1230" cy="150" r="270" fill="url(#d2036-soleil)" />
      <circle cx="1230" cy="150" r="58" fill="#fffbea" />

      {/* horizon qui ondule : mesas, éolienne à l'arrêt, dunes lointaines, mirage */}
      <g className="d2036__horizon" filter="url(#d2036-chaleur)">
        <path
          d="M0 430 L0 392 L90 388 L110 360 L230 356 L250 384 L420 390 L520 398 L560 372 L700 368 L720 396 L900 402 L1100 396 L1130 364 L1290 360 L1320 392 L1600 386 L1600 430 Z"
          fill="#d4985f"
          opacity="0.75"
        />
        <g stroke="#b88452" strokeLinecap="round" fill="#b88452">
          <line x1="470" y1="445" x2="470" y2="300" strokeWidth="5" />
          <circle cx="470" cy="300" r="6" />
          <line x1="470" y1="300" x2="430" y2="236" strokeWidth="4" />
          <line x1="470" y1="300" x2="540" y2="312" strokeWidth="4" />
          <line x1="470" y1="300" x2="462" y2="322" strokeWidth="4" /> {/* pale cassée */}
        </g>
        <path d="M0 455 Q200 405 420 445 T860 435 T1300 450 T1600 435 L1600 530 L0 530 Z" fill="url(#d2036-dune-loin)" />
        <ellipse className="d2036__mirage" cx="820" cy="478" rx="520" ry="14" fill="url(#d2036-mirage)" />
      </g>

      {/* dunes proches et lac asséché craquelé */}
      <path d="M0 525 Q260 475 520 510 T1040 505 T1600 495 L1600 700 L0 700 Z" fill="url(#d2036-dune-proche)" />
      <path d={LAC} fill="url(#d2036-lac)" />
      <g clipPath="url(#d2036-lac-forme)" stroke="#a5713f" fill="none" strokeLinejoin="round" strokeLinecap="round">
        {FISSURES.map((f, i) => (
          <polyline key={i} points={f.points} strokeWidth={f.epaisseur} />
        ))}
      </g>

      {/* bateau rouillé échoué au milieu du lac */}
      <g transform="translate(1150 600) rotate(-7)">
        <line x1="-10" y1="-34" x2="-10" y2="-95" stroke="#5c2c14" strokeWidth="4" />
        <line x1="-10" y1="-90" x2="40" y2="-40" stroke="#5c2c14" strokeWidth="1.5" />
        <rect x="-40" y="-34" width="55" height="34" fill="#9a4b23" />
        <rect x="-32" y="-27" width="12" height="9" fill="#3b1d0e" />
        <rect x="-14" y="-27" width="12" height="9" fill="#3b1d0e" />
        <path d="M-100 0 L100 0 L78 34 L-78 34 Z" fill="#7a381a" />
        <path d="M-60 4 L-58 26 M-10 4 L-12 30 M40 4 L38 28" stroke="#4a210d" strokeWidth="3" opacity="0.6" />
      </g>
      <ellipse cx="1140" cy="632" rx="140" ry="14" fill="#d9b27c" /> {/* ensablé */}

      {/* arbre mort */}
      <g stroke="#4b2c17" strokeLinecap="round" fill="none">
        <path d="M300 640 C306 600 288 560 300 500" strokeWidth="11" />
        <path d="M300 560 L258 518 L238 524" strokeWidth="6" />
        <path d="M298 532 L342 490 L364 494" strokeWidth="6" />
        <path d="M300 504 L290 462" strokeWidth="5" />
        <path d="M260 520 L248 492" strokeWidth="4" />
        <path d="M342 490 L348 466" strokeWidth="3" />
      </g>
      <ellipse cx="300" cy="642" rx="60" ry="8" fill="#b97d42" opacity="0.6" />

      {/* panneau de signalisation */}
      <g transform="translate(1440 560) rotate(5)">
        <rect x="-3" y="0" width="6" height="70" fill="#5a361b" />
        <rect x="-74" y="-44" width="148" height="46" rx="3" fill="#cfa35a" stroke="#5a361b" strokeWidth="3" />
        <text x="0" y="-25" textAnchor="middle" fontSize="14" fontWeight="700" fill="#3a210f" fontFamily="sans-serif">
          EAU POTABLE
        </text>
        <text x="0" y="-8" textAnchor="middle" fontSize="13" fill="#3a210f" fontFamily="sans-serif">
          → 412 km
        </text>
      </g>

      {/* virevoltant poussé par le vent : avance, rebondit et tourne sur lui-même */}
      <g className="d2036__virevoltant">
        <g className="d2036__virevoltant-rebond">
          <g className="d2036__virevoltant-roue" stroke="#7d4f24" strokeWidth="2" fill="none">
            <ellipse rx="22" ry="19" />
            <ellipse rx="20" ry="11" transform="rotate(40)" />
            <ellipse rx="18" ry="10" transform="rotate(-50)" />
            <path d="M-18 -6 Q0 8 18 -4 M-12 12 Q2 -14 14 10 M-6 -18 Q6 0 -4 18" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/** Fêlure dans la vitre (impact + rayons). */
function Felure() {
  return (
    <svg className="d2036__felure" viewBox="0 0 100 100">
      <path d="M50 50 L18 8 M50 50 L92 22 M50 50 L96 70 M50 50 L60 98 M50 50 L6 74 M50 50 L28 30 L12 34 M70 36 L78 30" />
      <circle cx="50" cy="50" r="3" />
    </svg>
  );
}

export default function Decor2036() {
  return (
    <div className="d2036">
      <div className="d2036__fenetre">
        <Paysage />
        <div className="d2036__poussiere">
          {POUSSIERE.map(([haut, taille, duree, decalage], i) => (
            <span
              key={i}
              style={
                {
                  top: `${haut}%`,
                  width: taille,
                  height: taille,
                  animationDuration: `${duree}s`,
                  animationDelay: `-${decalage}s`,
                } as CSSProperties
              }
            />
          ))}
        </div>
        <div className="d2036__stores">
          <span className="d2036__lame-cassee" />
        </div>
        <Felure />
        <div className="d2036__vitre" />
      </div>

      <div className="d2036__sol" />

      <div className="d2036__thermo">
        <span className="d2036__thermo-label">Ext.</span>
        <span className="d2036__thermo-valeur">54,3 °C</span>
        <span className="d2036__thermo-alerte">Alerte canicule · niveau 4</span>
      </div>

      <div className="d2036__chaleur" />
    </div>
  );
}
