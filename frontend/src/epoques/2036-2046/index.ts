import { inventionsExemple } from '../../musee/exemple';
import type { Epoque } from '../../musee/types';
import Cadre2036 from './Cadre';
import Decor2036 from './Decor';
import './theme.css';

// TODO : remplacer inventionsExemple(2036) par les vraies inventions (fichier inventions.ts)
export const epoque2036: Epoque = {
  titre: '2036 – 2046',
  sousTitre: 'Salle IV · Les années d’après',
  inventions: inventionsExemple(2036),
  Cadre: Cadre2036,
  Decor: Decor2036,
  className: 'epoque-2036',
};
