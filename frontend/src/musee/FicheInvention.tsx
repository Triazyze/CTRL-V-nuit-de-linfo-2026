import { useEffect, useRef } from 'react';
import type { Invention } from './types';

type Props = {
  invention: Invention;
  onClose: () => void;
};

/**
 * Pop-up de détail d'une invention.
 * Utilise <dialog> : fermeture avec Échap, focus piégé dans la pop-up, accessible au clavier.
 * Ses couleurs viennent des variables CSS de l'époque (--musee-*), donc elle suit le thème.
 */
export default function FicheInvention({ invention, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="fiche"
      aria-labelledby="fiche-titre"
      onClose={onClose}
      // clic sur le fond assombri (en dehors du contenu) = fermer
      onClick={(e) => e.target === ref.current && ref.current.close()}
    >
      <button type="button" className="fiche__fermer" onClick={() => ref.current?.close()} aria-label="Fermer la fiche">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M5 5 19 19M19 5 5 19" />
        </svg>
      </button>

      <div className="fiche__contenu">
        {invention.image && <img className="fiche__image" src={invention.image} alt="" />}

        <h2 id="fiche-titre">{invention.nom}</h2>
        <p className="fiche__meta">
          {invention.annee}
          {invention.inventeur && ` · ${invention.inventeur}`}
        </p>

        {/* le résumé en entier (il est coupé dans les cadres) */}
        <p className="fiche__resume">{invention.resume}</p>

        <p className="fiche__description">{invention.description}</p>

        {invention.anecdote && (
          <aside className="fiche__anecdote">
            <strong>Le saviez-vous ?</strong> {invention.anecdote}
          </aside>
        )}
      </div>
    </dialog>
  );
}
