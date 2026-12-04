import CadreParDefaut from '../../musee/CadreParDefaut';
import DecorParDefaut from '../../musee/DecorParDefaut';
import type { Epoque } from '../../musee/types';
import { inventions2026 } from './inventions';

// À personnaliser : remplace les inventions d'exemple, le Cadre, le Decor,
// et ajoute une className (avec un theme.css importé ici) pour les couleurs.
export const epoque2026: Epoque = {
  titre: '2026 – 2031',
  inventions: inventions2026,
  Cadre: CadreParDefaut,
  Decor: DecorParDefaut,
};
