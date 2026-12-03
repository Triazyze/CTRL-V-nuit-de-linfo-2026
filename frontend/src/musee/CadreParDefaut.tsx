import type { CadreProps } from './types';

/**
 * Cadre neutre, pour démarrer. Chaque époque le remplace par le sien
 * (même signature : `({ invention, onClick }: CadreProps)`).
 */
export default function CadreParDefaut({ invention, onClick }: CadreProps) {
  return (
    <button type="button" className="cadre-defaut" onClick={onClick}>
      {invention.image ? (
        <img src={invention.image} alt="" />
      ) : (
        <div className="cadre-defaut__vide">Image à venir</div>
      )}
      <span className="cadre-defaut__cartel">
        <strong>{invention.nom}</strong>
        <span>{invention.annee}</span>
        <span>{invention.resume}</span>
      </span>
    </button>
  );
}
