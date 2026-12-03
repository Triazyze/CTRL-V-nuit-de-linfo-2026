import type { CSSProperties } from 'react';
import type { CadreProps } from '../../musee/types';

/** Petit code d'archive stable tiré de l'id, ex. "ARC-7F3A" (pure déco). */
function codeArchive(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/**
 * Cadre 2041-2046 : panneau holographique en verre.
 * Coins lumineux, lignes de balayage sur l'image, apparition "matérialisée", glitch au survol.
 */
export default function Cadre2041({ invention, onClick }: CadreProps) {
  const code = codeArchive(invention.id);
  // décalage propre à chaque cadre, pour qu'ils ne clignotent pas tous en même temps
  const style = { '--delai': `${(code % 1000) / 250}s` } as CSSProperties;

  return (
    <button type="button" className="holo" style={style} onClick={onClick}>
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
  );
}
