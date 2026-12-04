import { useRef, useState } from 'react';
import { Link, useLocation, useOutletContext } from 'react-router-dom';
import type { PinguControls } from '../components/Layout';
import PinguGame from '../components/game-pinguin/PinguinGame';
import FicheInvention from './FicheInvention';
import { SALLES } from './salles';
import type { Epoque, Invention } from './types';
import './musee.css';

/**
 * Une salle du musée = un mur = une époque.
 * Structure identique pour toutes les époques : seuls le Cadre, le Decor et le thème changent.
 */
export default function SalleMusee({ epoque }: { epoque: Epoque }) {
  const roomRef = useRef<HTMLDivElement>(null);
  const [ouverte, setOuverte] = useState<Invention | null>(null);
  const { isPinguPlaying, setPinguPlaying, pinguPositionRef } = useOutletContext<PinguControls>();
  const { Cadre, Decor } = epoque;

  const { pathname } = useLocation();
  const index = SALLES.findIndex((s) => s.chemin === pathname);
  const precedente = index > 0 ? SALLES[index - 1] : undefined;
  const suivante = index >= 0 && index < SALLES.length - 1 ? SALLES[index + 1] : undefined;

  return (
    <div ref={roomRef} data-pingu-floor="" data-pingu-surface="bottom" className={`salle ${epoque.className ?? ''}`}>
      <div className="salle__decor" aria-hidden="true">
        <Decor />
      </div>

      <header className="salle__entete">
        <h1>{epoque.titre}</h1>
        {epoque.sousTitre && <p>{epoque.sousTitre}</p>}
      </header>

      <ul className="salle__mur">
        {epoque.inventions.map((invention) => (
          <li key={invention.id} data-pingu-surface="both" data-pingu-interact="">
            <Cadre invention={invention} onClick={() => setOuverte(invention)} />
          </li>
        ))}
      </ul>

      <nav className="salle__nav" aria-label="Changer de salle">
        {precedente ? <Link data-pingu-interact="" to={precedente.chemin}>← {precedente.titre}</Link> : <span />}
        {suivante ? <Link data-pingu-interact="" to={suivante.chemin}>{suivante.titre} →</Link> : <span />}
      </nav>

      {isPinguPlaying && <PinguGame mapRef={roomRef} positionRef={pinguPositionRef} jumpHeightRatio={0.48} foreground onExit={() => setPinguPlaying(false)} />}
      {ouverte && <FicheInvention invention={ouverte} onClose={() => setOuverte(null)} />}
    </div>
  );
}
