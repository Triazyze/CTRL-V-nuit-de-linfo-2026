import type { Epoque } from '../../musee/types';
import Cadre2026 from './Cadre';
import Decor2026 from './Decor';
import { inventions2026 } from './inventions';
import './theme.css';

export const epoque2026: Epoque = {
  titre: '2026 – 2031',
  sousTitre: 'Salle I · L’ère des IA',
  inventions: inventions2026,
  Cadre: Cadre2026,
  Decor: Decor2026,
  className: 'epoque-2026',
};
