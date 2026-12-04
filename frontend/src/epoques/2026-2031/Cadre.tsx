import type { CSSProperties } from 'react';
import type { CadreProps } from '../../musee/types';

/** Petit nombre stable tiré de l'id, pour varier chaque carte sans aléatoire. */
function empreinte(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/**
 * Cadre 2026-2031 : carte d'application « augmentée par l'IA ».
 * Bordure dégradée qui tourne, boîte de détection d'objet sur la photo avec un score de confiance,
 * et un balayage d'analyse au survol.
 */
export default function Cadre2026({ invention, onClick }: CadreProps) {
  const h = empreinte(invention.id);
  const confiance = 71 + (h % 29); // entre 71 et 99 %
  const style = { '--delai': `${(h % 5) * 0.12}s` } as CSSProperties;
  const boite = {
    top: `${12 + (h % 15)}%`,
    left: `${8 + ((h >> 3) % 20)}%`,
    width: `${45 + ((h >> 5) % 25)}%`,
    height: `${40 + ((h >> 7) % 25)}%`,
  } as CSSProperties;

  return (
    <button type="button" className="carte-ia" style={style} onClick={onClick}>
      <span className="carte-ia__entete" aria-hidden="true">
        <span className="carte-ia__puce">✦ IA</span>
        <span>{invention.annee}</span>
      </span>

      <span className="carte-ia__image">
        {invention.image ? (
          <img src={invention.image} alt="" />
        ) : (
          <span className="carte-ia__vide">Génération de l’image…</span>
        )}
        <span className="carte-ia__detection" style={boite} aria-hidden="true">
          <span className="carte-ia__etiquette">invention · {confiance} %</span>
        </span>
        <span className="carte-ia__scan" aria-hidden="true" />
      </span>

      <span className="carte-ia__titre">{invention.nom}</span>
      <span className="carte-ia__inventeur">{invention.inventeur ?? 'Inventeur non attribué'}</span>
      <span className="carte-ia__resume">{invention.resume}</span>
      <span className="carte-ia__action" aria-hidden="true">
        ✦ Résumer avec l’IA
      </span>
    </button>
  );
}
