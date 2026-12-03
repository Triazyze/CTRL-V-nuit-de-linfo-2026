import type { Invention } from '../../musee/types';
// Pour une image : mets le fichier dans frontend/public/ puis  image: '/nom-du-fichier.png',

/** Les 4 inventions de la salle 2041-2046. */
export const inventions2041: Invention[] = [
  {
    id: 'BS',
    nom: 'Balayeuse spatial',
    annee: 2042,
    inventeur: 'SANA Xecasp',
    image: '/trouNoir.png', // fichier dans frontend/public/
    resume: 'Récupère les bocaux pollué situé dans l’espace pour les broyaux dans ses aspirateurs spatiaux.',
    description:
      'Un trou noir artificielle est contenue dans ses robts pour détruire tout ce qui est aspiré\n\nUne IA détecte toute collision potentiels',
    anecdote: 'Si jamais un de ces robots se brise, c’est la fin.',
  },
  {
    id: 'NPG',
    nom: 'Poudrantan',
    annee: 2044,
    inventeur: 'DALLAS Korben',
    resume: 'Un plat déjà préparé il faut juste le mettre dans le micro-onde à eau.',
    description:
      'Simple rapide efficace\n\nJuste des ingrédient nocifs pour la santé qui produise un super plat',
    anecdote: '4 élément, le vent, le feu, l’air, la terre et le 5ème, c’est l’amour.',
  },
  {
    id: 'CC',
    nom: 'Couteaux de cuisine',
    annee: 2045,
    inventeur: 'LUCAS George',
    resume: 'Une lame de cuisine pour les maitres du Jeudi.',
    description:
      'Un couteau laser qui cuit la nourriture en même temps qu’on la coupe\n\nPermet de changer le mode de cuisine pour frire ou cuire',
    anecdote: 'Que la faim soit avec toi.',
  },
  {
    id: '3 coquillage',
    nom: '3 coquillage',
    annee: 2046,
    inventeur: 'BRAMBILLA Marco',
    resume: 'Je ne sais pas si vous êtes au courant, mais il n’y a plus de papier toilette.',
    description:
      'AHAHAHA, il ne sait pas se servir des 3 coquillages\n\nMerci beaucoup casse couille, putain de saloperie de machine à la noix',
    anecdote: 'A quoi servent les coquillages.',
  },
];
