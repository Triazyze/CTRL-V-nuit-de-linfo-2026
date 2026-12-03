import type { Invention } from './types';

/** 4 inventions bidon pour voir la salle avant d'avoir le vrai contenu. À remplacer. */
export function inventionsExemple(debut: number): Invention[] {
  return [1, 2, 3, 4].map((n) => ({
    id: `exemple-${n}`,
    nom: `Invention n°${n}`,
    annee: debut + n * 2,
    inventeur: 'À compléter',
    resume: 'Résumé en une phrase.',
    description:
      'Description détaillée de l’invention.\n\nUne ligne vide dans le texte crée un nouveau paragraphe.',
    anecdote: 'Un fait étonnant sur cette invention.',
  }));
}
