import type { Epoque } from '../../musee/types';
import Cadre2036 from './Cadre';
import Decor2036 from './Decor';
import { inventions2036 } from './inventions';
import './theme.css';

export const epoque2036: Epoque = {
  titre: '2036 – 2041',
  sousTitre: 'Salle III · La grande sécheresse',
  inventions: inventions2036,
  Cadre: Cadre2036,
  Decor: Decor2036,
  className: 'epoque-2036',
};
