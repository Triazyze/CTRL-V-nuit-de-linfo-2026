import type { Invention } from '../../musee/types';
// Pour une image : mets le fichier dans frontend/public/ puis  image: '/nom-du-fichier.png',

/** Les 4 inventions de la salle 2036-2041. */
export const inventions2036: Invention[] = [
  {
    id: 'Tentacule de lavage',
    nom: 'Tentacule de lavage',
    annee: 2040,
    inventeur: 'FUNAKI Kaito',
    image: '/toiletteTentacules.png', // fichier dans frontend/public/
    resume: 'Un cube rempli de tentacule méchanique qui vont te caresser la peau et nettoyer tout impureté dans ton corps.',
    description:
      'Les tentacules utilise de la chair de poulpe travaillé pour être aussi résistante que du cuir mais qui garde son gluant naturelle.\n\nUne huile thérapeutique et enduite régulièrement sur les tentacule grace à une capsule de gaz acheté dans les supermarchés',
    anecdote: 'heu je n’ai pas envi d’en parler ....',
  },
  {
    id: 'TGP',
    nom: 'Tartineurs grille pain',
    annee: 2039,
    inventeur: 'NIPA Grelil',
    resume: 'Pour un petit déjeuner parfait.',
    description:
      'Réchauffe le beurre et cuit ta tartine en même temps pour gagner du temps\n\nNe s’arrête pas de chauffer si on ne l’éteint pas',
    anecdote: 'Peut carboniser ta tartine et ta main.',
  },
  {
    id: 'VAPA',
    nom: 'Ventilateurs aspirant de pollution atmosphérique',
    annee: 2040,
    inventeur: 'SANA Xecasp',
    resume: 'PLus besoin de faire attention aux réchauffement climatique.',
    description:
      'Filtre l’air en l’aspirant et le rejette plus pur\n\nMet toute les impuretés dans des bocaux en verre qui sont envoyé dans l’espace',
    anecdote: 'Nettoyé la planète pour mieux polluer l’espace.',
  },
  {
    id: 'SR',
    nom: 'Steak de Grocafards',
    annee: 2037,
    inventeur: 'BRAUN Li',
    resume: 'Un cafard grossi scientifiquement.',
    description:
      'Il les grossissent pour qu’ils fasse la taille d’un boeuf et pour avoir plus de viande\n\nSérieusement faite pas ça…',
    anecdote: 'Qu’est ce que c’est que ça.',
  },
];
