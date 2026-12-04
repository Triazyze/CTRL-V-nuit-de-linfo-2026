import type { Invention } from '../../musee/types';
// Pour une image : mets le fichier dans frontend/public/ puis  image: '/nom-du-fichier.png',

/** Les 4 inventions de la salle 2026-2031. */
export const inventions2026: Invention[] = [
  {
    id: 'IM',
    nom: 'Insectomiam',
    annee: 2027,
    inventeur: 'ENTO Miller',
    image: 'insecte.jpg',
    resume: 'Le futur de la viande.',
    description:
      'Quand élever des animaux a pris trop de place, les insectes sont devenus beaucoup moins terrifiants.\n\nUn peu gluants, mais appétissants.',
    anecdote: 'Plutôt bon pour un truc qui traînait dans mes poubelles.',
  },
  {
    id: 'EV',
    nom: 'Économe à viande',
    annee: 2028,
    inventeur: 'SUCOB Paul',
    image: '/eplucheur-a-viande.jpeg', // fichier dans frontend/public/
    resume: 'Pour mieux nettoyer ta viande.',
    description:
      'Permet d’enlever la peau de ta viande sans abîmer la chair.\n\nLa chair peut être jetée ou gardée pour être mise dans un bouillon.',
    anecdote: 'Inutile.',
  },
  {
    id: 'AM',
    nom: 'Aspimural',
    annee: 2030,
    inventeur: 'LAW Rumin',
    image: '/aspi-mural.png',
    resume: 'Aspimural, Aspimural, il peut monter aux plafonds ? Bien sûr que non, c’est un aspi.',
    description:
      'Sa forme triangulaire lui permet d’utiliser sa succion pour s’accrocher lorsqu’il détecte un mur.\n\nIl y a de fortes chances qu’il chute lorsqu’il touche le plafond : attention à la tête !',
    anecdote: 'Pourquoi y a-t-il des traces sur mon mur ?',
  },
    {
    id: 'I-Toilette',
    nom: 'I-Toilette',
    annee: 2029,
    inventeur: 'KSUM Nole',
    image: '/i-toilette.jpeg', // fichier dans frontend/public/
    resume: 'Une toilette dotée d’une intelligence artificielle.',
    description:
      'Dotée d’une super-intelligence juste pour te scanner le boule, wow.\n\nElle te dit quel aliment tu as mangé et regarde ta défécation pour te dire quels aliments tu devrais éviter.',
    anecdote: 'Elle est dotée d’une intelligence juste pour que sa vie soit remplie de merde.',
  }
];
