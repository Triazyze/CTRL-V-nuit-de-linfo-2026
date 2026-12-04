import type { Invention } from '../../musee/types';
// Pour une image : mets le fichier dans frontend/public/ puis  image: '/nom-du-fichier.png',

/** Les 4 inventions de la salle 2031-2036. */
export const inventions2031: Invention[] = [
  {
    id: 'NCL',
    nom: 'La Miam Box',
    annee: 2032,
    inventeur: 'PHILTRONG Léo',
    image: 'miam-box.jpeg',
    resume:
      'Plus la viande devenait rare, plus la stocker est devenu primordial : la lyophilisation était la solution.',
    description:
      'Il suffit de chauffer et de mouiller et BAM, le plat est prêt.\n\nSec sur les bords, mais le plaisir de manger de la viande est là.',
    anecdote: 'Dommage pour les végans.',
  },
  {
    id: 'LM',
    nom: 'Lame de réchauffe',
    annee: 2033,
    inventeur: 'LEMMEF Nickolas',
    image: '/lame-de-rechauffe.jpeg', // fichier dans frontend/public/
    resume: 'Une lame chaude, parfaite pour ne plus manger froid.',
    description:
      'La lame peut être chauffée au micro-ondes grâce à son alliage non combustible.\n\nLe matériau de la lame retient la chaleur.',
    anecdote: 'Chaque découpe rend ta nourriture plus délicieuse.',
  },
  {
    id: 'ARA',
    nom: 'Aspirateur rural autonome',
    annee: 2034,
    inventeur: 'FEUK Cliff',
    image: '/aspi-rural.png',
    resume: 'Plus besoin d’humains pour nettoyer les rues.',
    description:
      'Un aspirateur autonome dirigé par une IA, qui aspire tout sur son passage mais évite les bâtiments.\n\nIl circule la nuit.',
    anecdote: 'Ne sortez pas dehors la nuit… Ils aspirent tout.',
  },
  {
    id: 'Toilette organique',
    nom: 'Toilette organique',
    annee: 2035,
    inventeur: 'FRANKY Victor',
    image: '/toilette-organique.jpeg', // fichier dans frontend/public/
    resume:
      'Un trône de cuir fabriqué à partir d’animaux en voie de disparition, dont l’eau de la chasse est le sang d’animaux exotiques.',
    description:
      'Elle fait polémique, mais comme ceux qui l’achètent ont énormément d’argent, personne ne peut rien dire.',
    anecdote: 'Des toilettes réservées à l’élite la plus riche.',
  },
];
