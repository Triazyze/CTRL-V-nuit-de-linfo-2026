import type { ComponentType } from 'react';

/** Une invention exposée : UN tableau sur le mur. */
export type Invention = {
  id: string; // unique dans l'époque, ex. "ascenseur-spatial"
  nom: string;
  annee: number;
  inventeur?: string;
  image?: string; // import Vite (`import img from './images/x.jpg'`) ou URL
  resume: string; // court, affiché sur le cadre
  description: string; // long, affiché dans la pop-up (une ligne vide = nouveau paragraphe)
  anecdote?: string; // le petit plus "complètement fou", affiché dans la pop-up
};

/** Ce que reçoit tout cadre, quelle que soit l'époque. */
export type CadreProps = {
  invention: Invention;
  onClick: () => void; // à brancher sur le clic du cadre : ouvre la pop-up
};

/** Une époque = un mur du musée : ses données + son habillage. */
export type Epoque = {
  titre: string; // ex. "2036 – 2046"
  sousTitre?: string;
  inventions: Invention[]; // 4 inventions
  Cadre: ComponentType<CadreProps>; // le cadre de l'époque, appliqué à chaque invention
  Decor: ComponentType; // le fond de la salle, derrière les cadres
  className?: string; // classe CSS de l'époque (couleurs, polices : voir musee.css)
};
