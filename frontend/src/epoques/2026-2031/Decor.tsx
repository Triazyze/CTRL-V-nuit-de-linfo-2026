import { useEffect, useRef, useState, type CSSProperties } from 'react';

/**
 * Décor 2026-2031 : l'ère des IA.
 * Une salle blanche et lisse, une baie sur une ville où l'IA est partout
 * (écrans à visage, hologramme d'assistant, chien-robot, caméras),
 * un œil d'IA qui suit la souris et un assistant qui écrit des messages un peu inquiétants.
 *
 * Couches, de l'arrière vers l'avant :
 *   mur et nuages colorés → paysage (ciel, tours avec écrans, hologramme, orbes, rue, chien-robot,
 *   caméras) → montants de la baie → sol brillant + bandeau LED → œil et assistant
 */

/** Générateur pseudo-aléatoire à graine : la ville est identique à chaque chargement. */
function aleatoire(graine: number) {
  let s = graine;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type TypeEcran = 'visage' | 'bulle' | 'texte';
type Tour = {
  x: number;
  largeur: number;
  hauteur: number;
  ecran?: { type: TypeEcran; x: number; y: number; l: number; h: number };
};

const SOL = 560; // ligne du trottoir dans le dessin
const TYPES: TypeEcran[] = ['visage', 'bulle', 'texte'];

function genererTours(graine: number, hMin: number, hMax: number, probaEcran: number): Tour[] {
  const r = aleatoire(graine);
  const tours: Tour[] = [];
  let x = -10;
  let n = 0;
  while (x < 1610) {
    const largeur = 70 + r() * 80;
    const hauteur = hMin + r() * (hMax - hMin);
    const tour: Tour = { x, largeur, hauteur };
    if (r() < probaEcran) {
      const l = largeur * 0.72;
      const h = l * 0.62;
      tour.ecran = {
        type: TYPES[n++ % TYPES.length],
        x: x + (largeur - l) / 2,
        y: SOL - hauteur + 16,
        l,
        h,
      };
    }
    tours.push(tour);
    x += largeur + 6 + r() * 20;
  }
  return tours;
}

const TOURS_LOIN = genererTours(26, 160, 330, 0);
const TOURS_PROCHES = genererTours(2026, 110, 250, 0.65);

/** Écran publicitaire posé sur une tour : visage d'IA, bulle de discussion ou « IA ». */
function Ecran({ ecran, i }: { ecran: NonNullable<Tour['ecran']>; i: number }) {
  const { type, x, y, l, h } = ecran;
  const delai = { animationDelay: `${(i * 0.7) % 4}s` } as CSSProperties;

  if (type === 'visage') {
    return (
      <g>
        <rect x={x} y={y} width={l} height={h} rx="6" fill="url(#d2026-ecran)" />
        <rect className="d2026__cligne" style={delai} x={x + l * 0.3} y={y + h * 0.28} width={l * 0.1} height={h * 0.26} rx="2" fill="#fff" />
        <rect className="d2026__cligne" style={delai} x={x + l * 0.6} y={y + h * 0.28} width={l * 0.1} height={h * 0.26} rx="2" fill="#fff" />
        <path
          d={`M${x + l * 0.32} ${y + h * 0.66} Q${x + l / 2} ${y + h * 0.86} ${x + l * 0.68} ${y + h * 0.66}`}
          stroke="#fff"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    );
  }
  if (type === 'bulle') {
    return (
      <g>
        <rect x={x} y={y} width={l} height={h} rx={h / 2.4} fill="#fff" stroke="#b9c3dd" strokeWidth="2" />
        {[0, 1, 2].map((p) => (
          <circle
            key={p}
            className="d2026__point"
            style={{ animationDelay: `${p * 0.2}s` } as CSSProperties}
            cx={x + l * (0.32 + p * 0.18)}
            cy={y + h / 2}
            r={Math.max(3, h * 0.08)}
            fill="#7c5cff"
          />
        ))}
      </g>
    );
  }
  return (
    <g>
      <rect x={x} y={y} width={l} height={h} rx="6" fill="#1b1f3b" />
      <text
        x={x + l / 2}
        y={y + h * 0.68}
        textAnchor="middle"
        fontSize={h * 0.5}
        fontWeight="800"
        fontFamily="sans-serif"
        fill="url(#d2026-irise)"
      >
        IA
      </text>
    </g>
  );
}

function Paysage() {
  return (
    <svg className="d2026__paysage" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="d2026-ciel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcdcff" />
          <stop offset="1" stopColor="#f4f8ff" />
        </linearGradient>
        <linearGradient id="d2026-ecran" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c5cff" />
          <stop offset="1" stopColor="#3fa9ff" />
        </linearGradient>
        <linearGradient id="d2026-irise" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7c5cff" />
          <stop offset="0.5" stopColor="#3fa9ff" />
          <stop offset="1" stopColor="#ff6ad5" />
        </linearGradient>
        <radialGradient id="d2026-orbe">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#b7a6ff" />
          <stop offset="1" stopColor="#7c5cff" stopOpacity="0" />
        </radialGradient>
        <pattern id="d2026-vitres" width="20" height="16" patternUnits="userSpaceOnUse">
          <rect y="4" width="20" height="7" fill="#dbe9fb" opacity="0.8" />
        </pattern>
      </defs>

      <rect width="1600" height="700" fill="url(#d2026-ciel)" />
      <circle cx="260" cy="110" r="90" fill="#fff" opacity="0.35" />
      <circle cx="260" cy="110" r="42" fill="#fffaf0" />

      {/* tours lointaines */}
      <g fill="#cdd6ea">
        {TOURS_LOIN.map((t, i) => (
          <rect key={i} x={t.x} y={SOL - t.hauteur} width={t.largeur} height={t.hauteur} />
        ))}
      </g>

      {/* hologramme de l'assistant, qui flotte au-dessus de la ville */}
      <g transform="translate(1040 70)">
        <g className="d2026__holo">
          <rect width="400" height="74" rx="37" fill="#fff" fillOpacity="0.6" stroke="url(#d2026-irise)" strokeWidth="3" />
          <path d="M30 82 L52 72 L64 72 Z" fill="#fff" fillOpacity="0.6" />
          <path d="M44 22 L49 33 L60 37 L49 41 L44 52 L39 41 L28 37 L39 33 Z" fill="url(#d2026-irise)" />
          <text x="76" y="46" fontSize="23" fontWeight="600" fontFamily="sans-serif" fill="#3b2aa8">
            Comment puis-je vous aider ?
          </text>
        </g>
      </g>

      {/* orbes d'assistance qui se promènent */}
      {[0, 1, 2].map((i) => (
        <g key={i} className={`d2026__orbe d2026__orbe--${i}`}>
          <circle r="16" fill="url(#d2026-orbe)" />
          <ellipse rx="14" ry="4" fill="none" stroke="#7c5cff" strokeWidth="1.2" opacity="0.7" />
        </g>
      ))}

      {/* tours proches, avec leurs écrans */}
      {TOURS_PROCHES.map((t, i) => (
        <g key={i}>
          <rect x={t.x} y={SOL - t.hauteur} width={t.largeur} height={t.hauteur} fill="#eef2fa" stroke="#c3cde3" />
          <rect
            x={t.x + 6}
            y={SOL - t.hauteur + (t.ecran ? t.ecran.h + 26 : 10)}
            width={t.largeur - 12}
            height={Math.max(0, t.hauteur - (t.ecran ? t.ecran.h + 26 : 10))}
            fill="url(#d2026-vitres)"
          />
          {t.ecran && <Ecran ecran={t.ecran} i={i} />}
        </g>
      ))}

      {/* rue */}
      <rect y={SOL} width="1600" height={700 - SOL} fill="#dfe4ee" />
      <rect y={SOL} width="1600" height="12" fill="#c8cfdd" />
      <line x1="0" y1="650" x2="1600" y2="650" stroke="#fff" strokeWidth="5" strokeDasharray="40 30" />

      {/* chien-robot de livraison */}
      <g className="d2026__chien">
        <g stroke="#9aa6c4" strokeWidth="3" strokeLinecap="round">
          <line className="d2026__patte" x1="-16" y1="-2" x2="-16" y2="16" />
          <line className="d2026__patte d2026__patte--b" x1="-8" y1="-2" x2="-8" y2="16" />
          <line className="d2026__patte d2026__patte--b" x1="8" y1="-2" x2="8" y2="16" />
          <line className="d2026__patte" x1="16" y1="-2" x2="16" y2="16" />
        </g>
        <rect x="-24" y="-16" width="48" height="16" rx="7" fill="#f7f8fd" stroke="#9aa6c4" strokeWidth="1.5" />
        <rect x="-12" y="-26" width="22" height="10" rx="3" fill="#7c5cff" /> {/* colis */}
        <rect x="20" y="-26" width="18" height="13" rx="4" fill="#f7f8fd" stroke="#9aa6c4" strokeWidth="1.5" />
        <rect x="27" y="-22" width="9" height="3" rx="1.5" fill="#3fa9ff" />
      </g>

      {/* caméras de surveillance au premier plan */}
      {[
        [130, 1],
        [1480, -1],
      ].map(([x, sens], i) => (
        <g key={i} transform={`translate(${x} 0)`}>
          <rect x="-4" y="420" width="8" height="200" fill="#aeb8cf" />
          <g transform={`translate(0 420) scale(${sens} 1) rotate(18)`}>
            <rect x="0" y="-10" width="46" height="20" rx="4" fill="#f3f5fb" stroke="#9aa6c4" strokeWidth="1.5" />
            <circle cx="46" cy="0" r="6" fill="#1b1f3b" />
            <circle className="d2026__rec" cx="10" cy="-4" r="3" fill="#ff3b5c" />
          </g>
        </g>
      ))}
    </svg>
  );
}

/** Œil d'IA accroché au mur : la pupille suit le pointeur partout sur la page. */
function Oeil() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const oeil = ref.current;
    if (!oeil) return;
    const suivre = (e: PointerEvent) => {
      const r = oeil.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const distance = Math.hypot(dx, dy) || 1;
      const amplitude = Math.min(1, distance / 250) * 12; // la pupille bouge de 12px au plus
      oeil.style.setProperty('--regard-x', `${(dx / distance) * amplitude}px`);
      oeil.style.setProperty('--regard-y', `${(dy / distance) * amplitude}px`);
    };
    window.addEventListener('pointermove', suivre);
    return () => window.removeEventListener('pointermove', suivre);
  }, []);

  return (
    <div className="d2026__oeil" ref={ref}>
      <span className="d2026__iris">
        <span className="d2026__reflet" />
      </span>
      <span className="d2026__paupiere" />
    </div>
  );
}

const MESSAGES = [
  'Bonjour ! Je suis ARIA, votre guide. Je ne vous juge pas.',
  'Vous regardez ce cadre depuis 4 secondes. Je l’ajoute à votre panier ?',
  'Analyse faciale terminée : 82 % d’ennui détecté.',
  'Votre frigo m’informe que vous devriez manger moins.',
  'J’ai écrit ce musée. Et aussi votre dernier devoir.',
  'Vos données sont en sécurité*. (*chez nous)',
];

/** Assistant qui écrit ses messages lettre par lettre, puis passe au suivant. */
function Assistant() {
  const reduit =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [indexMessage, setIndexMessage] = useState(0);
  const [longueur, setLongueur] = useState(0);
  const message = MESSAGES[indexMessage];

  useEffect(() => {
    if (longueur < message.length) {
      const t = setTimeout(() => setLongueur(reduit ? message.length : longueur + 1), 35);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setLongueur(0);
      setIndexMessage((i) => (i + 1) % MESSAGES.length);
    }, 3500);
    return () => clearTimeout(t);
  }, [longueur, message, reduit]);

  return (
    <div className="d2026__assistant">
      <span className="d2026__avatar" />
      <span className="d2026__message">{message.slice(0, longueur)}</span>
    </div>
  );
}

export default function Decor2026() {
  return (
    <div className="d2026">
      <span className="d2026__nuage d2026__nuage--1" />
      <span className="d2026__nuage d2026__nuage--2" />
      <span className="d2026__nuage d2026__nuage--3" />

      <div className="d2026__fenetre">
        <Paysage />
        <div className="d2026__vitre" />
      </div>

      <div className="d2026__sol" />
      <div className="d2026__led" />

      <Oeil />
      <div className="d2026__surveillance">Nous vous observons pour votre confort</div>
      <Assistant />
    </div>
  );
}
