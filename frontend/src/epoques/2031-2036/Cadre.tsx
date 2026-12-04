import type { CSSProperties } from 'react';
import type { CadreProps } from '../../musee/types';

/** Petit nombre stable tiré de l'id, pour varier chaque caisse sans aléatoire. */
function empreinte(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/**
 * Cadre 2031-2036 : caisse militaire contenant un dossier classifié.
 * La photo est vue en vision nocturne à travers un viseur.
 * Au survol, le viseur se verrouille (il se resserre et passe au rouge) et la photo reprend ses couleurs.
 */
export default function Cadre2031({ invention, onClick }: CadreProps) {
  const h = empreinte(invention.id);
  const style = { '--delai': `${(h % 5) * 0.12}s` } as CSSProperties;

  return (
    <button type="button" className="caisse" style={style} onClick={onClick}>
      <span className="caisse__bandeau" aria-hidden="true">
        <span>Dossier Nº {String(h % 10000).padStart(4, '0')}</span>
        <span>{invention.annee}</span>
      </span>

      <span className="caisse__viseur">
        {invention.image ? (
          <img src={invention.image} alt="" />
        ) : (
          <span className="caisse__vide">Image brouillée</span>
        )}
        <span className="caisse__reticule" aria-hidden="true">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="18" />
            <line x1="50" y1="22" x2="50" y2="40" />
            <line x1="50" y1="60" x2="50" y2="78" />
            <line x1="22" y1="50" x2="40" y2="50" />
            <line x1="60" y1="50" x2="78" y2="50" />
          </svg>
        </span>
        <span className="caisse__statut" aria-hidden="true">
          <span className="caisse__statut-recherche">● Recherche…</span>
          <span className="caisse__statut-verrou">◉ Cible verrouillée</span>
        </span>
      </span>

      <span className="caisse__cartel">
        <strong className="caisse__titre">{invention.nom}</strong>
        <span className="caisse__inventeur">{invention.inventeur ?? 'Inventeur : [données effacées]'}</span>
        <span className="caisse__resume">{invention.resume}</span>
        <span className="caisse__tampon" aria-hidden="true">
          Classifié
        </span>
      </span>

      <span className="caisse__action" aria-hidden="true">
        Déclassifier ▸
      </span>
    </button>
  );
}
