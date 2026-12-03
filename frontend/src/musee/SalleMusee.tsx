import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import FicheInvention from './FicheInvention';
import { SALLES } from './salles';
import type { Epoque, Invention } from './types';
import './musee.css';

/**
 * Une salle du musée = un mur = une époque.
 * Structure identique pour toutes les époques : seuls le Cadre, le Decor et le thème changent.
 */
export default function SalleMusee({ epoque }: { epoque: Epoque }) {
  const [ouverte, setOuverte] = useState<Invention | null>(null);
  const { Cadre, Decor } = epoque;

  const { pathname } = useLocation();
  const index = SALLES.findIndex((s) => s.chemin === pathname);
  const precedente = index > 0 ? SALLES[index - 1] : undefined;
  const suivante = index >= 0 && index < SALLES.length - 1 ? SALLES[index + 1] : undefined;

  return (
    <div className={`salle ${epoque.className ?? ''}`}>
      <div className="salle__decor" aria-hidden="true">
        <Decor />
      </div>

      <header className="salle__entete">
        <h1>{epoque.titre}</h1>
        {epoque.sousTitre && <p>{epoque.sousTitre}</p>}
      </header>

      <ul className="salle__mur">
        {epoque.inventions.map((invention) => (
          <li key={invention.id}>
            <Cadre invention={invention} onClick={() => setOuverte(invention)} />
          </li>
        ))}
      </ul>

      <nav className="salle__nav" aria-label="Changer de salle">
        {precedente ? <Link to={precedente.chemin}>← {precedente.titre}</Link> : <span />}
        <Link to="/">Accueil</Link>
        {suivante ? <Link to={suivante.chemin}>{suivante.titre} →</Link> : <span />}
      </nav>

      {ouverte && <FicheInvention invention={ouverte} onClose={() => setOuverte(null)} />}
    </div>
  );
}
