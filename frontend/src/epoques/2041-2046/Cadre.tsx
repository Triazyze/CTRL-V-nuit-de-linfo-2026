import type { CSSProperties } from 'react';
import type { CadreProps } from '../../musee/types';

/** Petit code d'archive stable tiré de l'id, ex. "ARC-7F3A" (pure déco). */
function codeArchive(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/** Particules de lumière qui montent dans le faisceau : [position x, durée, décalage]. */
const PARTICULES = [
  [70, 2.6, 0],
  [88, 3.4, 1.2],
  [100, 2.2, 0.6],
  [112, 3.0, 1.8],
  [130, 2.8, 0.3],
  [94, 3.8, 2.4],
  [120, 2.4, 1.5],
] as const;

/**
 * Projecteur holographique posé au sol : un émetteur et un faisceau qui s'élargit vers le cadre.
 * Les ids des dégradés sont fixes : ils sont identiques pour les 4 cadres, donc pas de conflit.
 */
function Faisceau() {
  return (
    <svg className="holo-faisceau" viewBox="0 0 200 90" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="faisceau-degrade" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#00e5ff" stopOpacity="0.75" />
          <stop offset="0.6" stopColor="#00e5ff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#00e5ff" stopOpacity="0.04" />
        </linearGradient>
        <radialGradient id="faisceau-emetteur">
          <stop offset="0" stopColor="#eaffff" />
          <stop offset="0.4" stopColor="#00e5ff" stopOpacity="0.8" />
          <stop offset="1" stopColor="#00e5ff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* le cône de lumière, du sol (étroit) vers le cadre (large) */}
      <polygon className="holo-faisceau__cone" points="10,0 190,0 112,84 88,84" fill="url(#faisceau-degrade)" />
      {/* arêtes du cône, un peu plus vives */}
      <line x1="10" y1="0" x2="88" y2="84" className="holo-faisceau__arete" />
      <line x1="190" y1="0" x2="112" y2="84" className="holo-faisceau__arete" />

      {PARTICULES.map(([x, duree, decalage], i) => (
        <circle
          key={i}
          className="holo-faisceau__particule"
          cx={x}
          cy={84}
          r={0.9}
          style={{ animationDuration: `${duree}s`, animationDelay: `${decalage}s` }}
        />
      ))}

      {/* l'émetteur au sol */}
      <ellipse cx="100" cy="85" rx="34" ry="5" fill="url(#faisceau-emetteur)" />
      <ellipse cx="100" cy="86" rx="16" ry="2.5" fill="#0a1a24" stroke="#00e5ff" strokeWidth="0.6" />
    </svg>
  );
}

/**
 * Cadre 2041-2046 : panneau holographique en verre, projeté par un faisceau depuis le sol.
 * Coins lumineux, lignes de balayage sur l'image, apparition "matérialisée", flottement, glitch au survol.
 *
 * Structure :
 *   .holo-socle        (porte --delai)
 *     .holo-flotte     (monte et descend doucement)
 *       button.holo    (le panneau cliquable)
 *     svg.holo-faisceau (fixe : le projecteur ne flotte pas)
 */
export default function Cadre2041({ invention, onClick }: CadreProps) {
  const code = codeArchive(invention.id);
  // décalage propre à chaque cadre, pour qu'ils ne clignotent ni ne flottent tous en même temps
  const style = { '--delai': `${(code % 1000) / 250}s` } as CSSProperties;

  return (
    <div className="holo-socle" style={style}>
      <div className="holo-flotte">
        <button type="button" className="holo" onClick={onClick}>
          <span className="holo__hud" aria-hidden="true">
            <span>ARC-{code.toString(16).slice(0, 4).toUpperCase()}</span>
            <span>{invention.annee}</span>
          </span>

          <span className="holo__ecran">
            {invention.image ? (
              <img src={invention.image} alt="" />
            ) : (
              <span className="holo__signal">Signal indisponible</span>
            )}
          </span>

          <span className="holo__titre">{invention.nom}</span>
          <span className="holo__resume">{invention.resume}</span>
          <span className="holo__action" aria-hidden="true">
            ▸ Ouvrir le dossier
          </span>
        </button>
      </div>
      <Faisceau />
    </div>
  );
}
