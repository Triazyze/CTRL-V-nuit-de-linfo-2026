import CadreParDefaut from '../../musee/CadreParDefaut';
import DecorParDefaut from '../../musee/DecorParDefaut';
import type { Epoque } from '../../musee/types';
import { inventions2031 } from './inventions';

// À personnaliser : remplace les inventions d'exemple, le Cadre, le Decor,
// et ajoute une className (avec un theme.css importé ici) pour les couleurs.
export const epoque2031: Epoque = {
  titre: '2031 – 2036',
  inventions: inventions2031,
  Cadre: CadreParDefaut,
  Decor: DecorParDefaut,
};
