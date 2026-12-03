import type { Epoque } from '../../musee/types';
import Cadre2041 from './Cadre';
import Decor2041 from './Decor';
import { inventions2041 } from './inventions';
import './theme.css';

export const epoque2041: Epoque = {
  titre: '2041 – 2046',
  sousTitre: 'Salle IV · Les années d’après',
  inventions: inventions2041,
  Cadre: Cadre2041,
  Decor: Decor2041,
  className: 'epoque-2041',
};
