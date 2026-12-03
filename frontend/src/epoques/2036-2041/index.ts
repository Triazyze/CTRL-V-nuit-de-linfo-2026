import CadreParDefaut from '../../musee/CadreParDefaut';
import DecorParDefaut from '../../musee/DecorParDefaut';
import type { Epoque } from '../../musee/types';
import { inventions2036 } from './inventions';

// À personnaliser : remplace les inventions d'exemple, le Cadre, le Decor,
// et ajoute une className (avec un theme.css importé ici) pour les couleurs.
export const epoque2036: Epoque = {
  titre: '2036 – 2041',
  inventions: inventions2036,
  Cadre: CadreParDefaut,
  Decor: DecorParDefaut,
};
