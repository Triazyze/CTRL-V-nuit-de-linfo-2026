import { inventionsExemple } from '../../musee/exemple';
import type { Epoque } from '../../musee/types';
import Cadre2041 from './Cadre';
import Decor2041 from './Decor';
import './theme.css';

// TODO : remplacer inventionsExemple(2041) par les vraies inventions
export const epoque2041: Epoque = {
  titre: '2041 – 2046',
  sousTitre: 'Salle IV · Les années d’après',
  inventions: inventionsExemple(2041),
  Cadre: Cadre2041,
  Decor: Decor2041,
  className: 'epoque-2041',
};
