import type { Invention } from '../../musee/types';
// Pour une image : mets le fichier dans frontend/public/ puis  image: '/nom-du-fichier.png',

/** Les 4 inventions de la salle 2041-2046. */
export const inventions2041: Invention[] = [
  {
    id: "NPG",
    nom: "Poudrantan",
    annee: 2044,
    inventeur: "DALLAS Korben",
    image: 'poudrantan.jpeg',
    resume: "Un plat déjà préparé, il faut juste le mettre dans le micro-ondes à eau.",
    description: "Simple, rapide, efficace.\n\nJuste des ingrédients nocifs pour la santé qui produisent un super plat.",
    anecdote: "4 éléments : le vent, le feu, l’air, la terre. Et le 5ème, c’est l’amour."
  },
  {
    id: 'CC',
    nom: 'Couteau de cuisine',
    annee: 2045,
    inventeur: 'LUCAS George',
    image: '/couteau-cuisinier.jpeg', // fichier dans frontend/public/
    resume: 'Une lame de cuisine pour les maîtres du Jeudi.',
    description:
      'Un couteau laser qui cuit la nourriture en même temps qu’on la coupe.\n\nPermet de changer de mode de cuisson pour frire ou cuire.',
    anecdote: 'Que la faim soit avec toi.',
  },
  {
    id: 'BS',
    nom: 'Balayeuse spatiale',
    annee: 2042,
    inventeur: 'SANA Xecasp',
    image: '/trouNoir.png', // fichier dans frontend/public/
    resume: 'Récupère les bocaux pollués situés dans l’espace pour les broyer dans ses aspirateurs spatiaux.',
    description:
      'Un trou noir artificiel est contenu dans ses robots pour détruire tout ce qui est aspiré.\n\nUne IA détecte toute collision potentielle.',
    anecdote: 'Si jamais un de ces robots se brise, c’est la fin.',
  },
  {
    id: '3 coquillage',
    nom: '3 coquillages',
    annee: 2046,
    inventeur: 'BRAMBILLA Marco',
    image: '/3-coquillage.png', // fichier dans frontend/public/
    resume: 'Je ne sais pas si vous êtes au courant, mais il n’y a plus de papier toilette.',
    description:
      'AHAHAHA, il ne sait pas se servir des 3 coquillages !\n\nMerci beaucoup, casse-couille, putain de saloperie de machine à la noix !',
    anecdote: 'À quoi servent les coquillages ?',
  },
];
