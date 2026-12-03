/**
 * Décor 2036-2046 : une baie vitrée donnant sur une mégapole dystopique.
 * Tout est généré (SVG + CSS), aucune image à charger.
 *
 * Couches, de l'arrière vers l'avant :
 *   ciel pollué → 3 rangées d'immeubles → smog → véhicules volants → pluie → montants de la baie + reflet → sol du musée
 */

const L = 1600; // largeur du dessin SVG (il est étiré pour couvrir l'écran)
const H = 900;

type Fenetre = { x: number; y: number; couleur: string; opacite: number };
type Immeuble = { x: number; largeur: number; hauteur: number; fenetres: Fenetre[]; balise: boolean };

/** Générateur pseudo-aléatoire à graine : la ville est identique à chaque chargement. */
function aleatoire(graine: number) {
  let s = graine;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function genererRangee(
  graine: number,
  o: { hMin: number; hMax: number; lMin: number; lMax: number; densiteFenetres: number },
): Immeuble[] {
  const r = aleatoire(graine);
  const immeubles: Immeuble[] = [];
  let x = -20;
  while (x < L) {
    const largeur = o.lMin + r() * (o.lMax - o.lMin);
    const hauteur = o.hMin + r() * (o.hMax - o.hMin);
    const fenetres: Fenetre[] = [];
    for (let fy = H - hauteur + 12; fy < H - 10; fy += 14) {
      for (let fx = x + 6; fx < x + largeur - 8; fx += 10) {
        if (r() < o.densiteFenetres) {
          fenetres.push({
            x: fx,
            y: fy,
            couleur: r() < 0.7 ? '#ffb347' : '#5ff3ff',
            opacite: 0.35 + r() * 0.65,
          });
        }
      }
    }
    immeubles.push({ x, largeur, hauteur, fenetres, balise: r() < 0.25 });
    x += largeur + r() * 10;
  }
  return immeubles;
}

// Calculé une seule fois au chargement du module, pas à chaque rendu
const LOIN = genererRangee(7, { hMin: 320, hMax: 620, lMin: 40, lMax: 90, densiteFenetres: 0.03 });
const MILIEU = genererRangee(42, { hMin: 200, hMax: 460, lMin: 50, lMax: 110, densiteFenetres: 0.08 });
const PROCHE = genererRangee(1337, { hMin: 90, hMax: 300, lMin: 80, lMax: 170, densiteFenetres: 0.16 });

function Rangee({ immeubles, couleur }: { immeubles: Immeuble[]; couleur: string }) {
  return (
    <g>
      {immeubles.map((im, i) => (
        <g key={i}>
          <rect x={im.x} y={H - im.hauteur} width={im.largeur} height={im.hauteur} fill={couleur} />
          {im.fenetres.map((f, j) => (
            <rect key={j} x={f.x} y={f.y} width={4} height={6} fill={f.couleur} opacity={f.opacite} />
          ))}
          {im.balise && (
            <>
              <line
                x1={im.x + im.largeur / 2}
                y1={H - im.hauteur}
                x2={im.x + im.largeur / 2}
                y2={H - im.hauteur - 30}
                stroke={couleur}
                strokeWidth={2}
              />
              <circle className="d2036__balise" cx={im.x + im.largeur / 2} cy={H - im.hauteur - 30} r={2.5} />
            </>
          )}
        </g>
      ))}
    </g>
  );
}

export default function Decor2036() {
  return (
    <div className="d2036">
      <div className="d2036__ciel" />

      <svg className="d2036__ville" viewBox={`0 0 ${L} ${H}`} preserveAspectRatio="xMidYMax slice">
        <defs>
          <filter id="d2036-halo" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" result="flou" />
            <feMerge>
              <feMergeNode in="flou" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <Rangee immeubles={LOIN} couleur="#1b1236" />

        {/* Panneau publicitaire géant */}
        <g className="d2036__pub" filter="url(#d2036-halo)">
          <rect x={1060} y={330} width={230} height={70} fill="none" stroke="#ff2bd6" strokeWidth={3} />
          <text x={1175} y={362} textAnchor="middle" fill="#ff2bd6" fontSize={22} fontFamily="monospace">
            AIR PUR · 42€/h
          </text>
          <text x={1175} y={388} textAnchor="middle" fill="#ff2bd6" fontSize={12} fontFamily="monospace">
            respirez premium™
          </text>
        </g>

        <Rangee immeubles={MILIEU} couleur="#100b22" />
        <Rangee immeubles={PROCHE} couleur="#06050d" />
      </svg>

      <div className="d2036__smog" />

      <div className="d2036__vehicule" style={{ top: '22%', animationDuration: '26s' }} />
      <div className="d2036__vehicule d2036__vehicule--retour" style={{ top: '31%', animationDuration: '38s' }} />
      <div className="d2036__vehicule" style={{ top: '15%', animationDuration: '50s', animationDelay: '-20s' }} />

      <div className="d2036__pluie" />
      <div className="d2036__vitre" />
      <div className="d2036__sol" />
    </div>
  );
}
