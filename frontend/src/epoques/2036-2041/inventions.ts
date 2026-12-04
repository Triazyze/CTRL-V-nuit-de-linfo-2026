import type { Invention } from '../../musee/types';
// Pour une image : mets le fichier dans frontend/public/ puis  image: '/nom-du-fichier.png',

/** Les 4 inventions de la salle 2036-2041. */
export const inventions2036: Invention[] = [
  {
    id: 'SR',
    nom: 'Steak de Grocafards',
    annee: 2037,
    inventeur: 'BRAUN Li',
    image: 'steak-grocafards.jpeg',
    resume: 'Un cafard grossi scientifiquement.',
    description:
      'Ils les font grossir jusqu’à la taille d’un bœuf pour avoir plus de viande.\n\nSérieusement, ne faites pas ça…',
    anecdote: 'Qu’est-ce que c’est que ça ?',
  },
  {
    id: 'TGP',
    nom: 'Tartineur grille-pain',
    annee: 2039,
    inventeur: 'NIPA Grelil',
    image: '/tartineurs-grille-pain.jpeg', // fichier dans frontend/public/
    resume: 'Pour un petit-déjeuner parfait.',
    description:
      'Réchauffe le beurre et cuit ta tartine en même temps pour gagner du temps.\n\nNe s’arrête pas de chauffer si on ne l’éteint pas.',
    anecdote: 'Peut carboniser ta tartine et ta main.',
  },
  {
    id: 'VAPA',
    nom: 'Ventilateur aspirant de pollution atmosphérique',
    annee: 2040,
    inventeur: 'SANA Xecasp',
    image: 'aspi-atmos.png',
    resume: 'Plus besoin de faire attention au réchauffement climatique.',
    description:
      'Filtre l’air en l’aspirant et le rejette plus pur.\n\nMet toutes les impuretés dans des bocaux en verre qui sont envoyés dans l’espace.',
    anecdote: 'Nettoyer la planète pour mieux polluer l’espace.',
  },
  {
    id: 'Tentacule de lavage',
    nom: 'Tentacule de lavage',
    annee: 2040,
    inventeur: 'FUNAKI Kaito',
    image: '/toiletteTentacules.png', // fichier dans frontend/public/
    resume: 'Un cube rempli de tentacules mécaniques qui vont te caresser la peau et nettoyer toutes les impuretés de ton corps.',
    description:
      'Les tentacules utilisent de la chair de poulpe travaillée pour être aussi résistante que du cuir, tout en gardant son côté gluant naturel.\n\nUne huile thérapeutique est régulièrement enduite sur les tentacules grâce à une capsule de gaz achetée au supermarché.',
    anecdote: 'Heu… je n’ai pas envie d’en parler…',
  }
];
