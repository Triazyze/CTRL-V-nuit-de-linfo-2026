import type { CSSProperties } from 'react';
import type { CadreProps } from '../../musee/types';

/** Petit nombre stable tiré de l'id, pour varier chaque vitrine sans aléatoire. */
function empreinte(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

/**
 * Cadre 2036-2041 : vitrine climatisée en bois blanchi par le soleil.
 * La photo est décolorée par la chaleur et reprend ses couleurs au survol (le filtre UV s'allume).
 * Chaque vitrine est légèrement de travers (le bois a travaillé) et se redresse au survol.
 */
export default function Cadre2036({ invention, onClick }: CadreProps) {
  const h = empreinte(invention.id);
  const style = {
    '--inclinaison': `${((h % 7) - 3) * 0.5}deg`, // entre -1.5° et +1.5°
    '--delai': `${(h % 5) * 0.12}s`,
  } as CSSProperties;

  return (
    <button type="button" className="vitrine" style={style} onClick={onClick}>
      <span className="vitrine__etiquette" aria-hidden="true">
        <span>
          Vitrine climatisée · <span className="vitrine__froid">{18 + (h % 4)} °C</span>
        </span>
        <span>{invention.annee}</span>
      </span>

      <span className="vitrine__verre">
        {invention.image ? (
          <img src={invention.image} alt="" />
        ) : (
          <span className="vitrine__vide">Photo brûlée par le soleil</span>
        )}
        <span className="vitrine__reflet" aria-hidden="true" />
      </span>

      <span className="vitrine__cartel">
        <strong className="vitrine__titre">{invention.nom}</strong>
        <span className="vitrine__inventeur">{invention.inventeur ?? 'Inventeur inconnu'}</span>
        <span className="vitrine__resume">{invention.resume}</span>
      </span>

      <span className="vitrine__action" aria-hidden="true">
        Consulter la fiche →
      </span>
    </button>
  );
}
