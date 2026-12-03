import type { Invention } from '../../musee/types';
// Pour une image : mets le fichier dans ./images/ puis
// import imgExemple from './images/exemple.jpg';  et  image: imgExemple,

/** Les 4 inventions de la salle 2041-2046. */
export const inventions2041: Invention[] = [
  {
    id: 'Tentacule de lavage',
    nom: 'Tentacule de lavage',
    annee: 2042,
    inventeur: 'FUNAKI Kaito',
    image: '/toiletteTentacules.png', // fichier dans frontend/public/
    resume: 'Un cube rempli de tentacule méchanique qui vont te caresser la peau et nettoyer tout impureté dans ton corps.',
    description: 'Les tentacules utilise de la chair de poulpe travaillé pour être aussi résistante que du cuir mais qui garde son gluant naturelle.\n\nUne huile thérapeutique et enduite régulièrement sur les tentacule grace à une capsule de gaz acheté dans les supermarchés.',
    anecdote: 'heu je n\'ai pas envi d\'en parler ....',
  },
  {
    id: 'BS',
    nom: 'Balayeuse spatial',
    annee: 2043,
    inventeur: 'SANA Xecasp',
    image: '/trouNoir.png', // fichier dans frontend/public/
    resume: 'Récupère les bocaux pollué situé dans l’espace pour les broyaux dans ses aspirateurs spatiaux.',
    description: 'Un trou noir artificielle est contenue dans ses robts pour détruire tout ce qui est aspiré\n\nUne IA détecte toute collision potentiels',
    anecdote: 'Si jamais un de ces robots se brise, c’est la fin.',
  },
  {
    id: 'invention-3',
    nom: 'Invention n°3',
    annee: 2044,
    resume: 'À compléter.',
    description: 'À compléter.',
  },
  {
    id: 'invention-4',
    nom: 'Invention n°4',
    annee: 2045,
    resume: 'À compléter.',
    description: 'À compléter.',
  },
];
