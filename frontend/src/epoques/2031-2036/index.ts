import type { Epoque } from '../../musee/types';
import Cadre2031 from './Cadre';
import Decor2031 from './Decor';
import { inventions2031 } from './inventions';
import './theme.css';

export const epoque2031: Epoque = {
  titre: '2031 – 2036',
  sousTitre: 'Salle II · Le ciel en guerre',
  inventions: inventions2031,
  Cadre: Cadre2031,
  Decor: Decor2031,
  className: 'epoque-2031',
};
