import CadreParDefaut from '../../musee/CadreParDefaut';
import DecorParDefaut from '../../musee/DecorParDefaut';
import { inventionsExemple } from '../../musee/exemple';
import type { Epoque } from '../../musee/types';

// À personnaliser : remplace les inventions d'exemple, le Cadre, le Decor,
// et ajoute une className (avec un theme.css importé ici) pour les couleurs.
export const epoque2041: Epoque = {
  titre: '2041 – 2046',
  inventions: inventionsExemple(2041),
  Cadre: CadreParDefaut,
  Decor: DecorParDefaut,
};
