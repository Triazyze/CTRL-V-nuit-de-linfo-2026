export const sallesChronoMax = 20;
export const pointsParSalle = 100;
export const pointsPerdusParPV = 10;
const tailleClassement = 5;
const cleClassement = 'memoire-2046-chrono-v1';

export type ModeJeu = 'infini' | 'chrono';
export type ScoreChrono = { salles: number; tempsMs: number; points: number };

export function ajusterPointsChrono(points: number, gagneSalle: boolean, pvPerdus: number) {
  return Math.max(0, points + (gagneSalle ? pointsParSalle : 0) - pvPerdus * pointsPerdusParPV);
}

function lireScore(valeur: unknown): ScoreChrono | undefined {
  if (!valeur || typeof valeur !== 'object' || !('salles' in valeur) || !('tempsMs' in valeur)) return;
  const { salles, tempsMs } = valeur;
  if (
    typeof salles !== 'number' || !Number.isInteger(salles) || salles < 0 || salles > sallesChronoMax ||
    typeof tempsMs !== 'number' || !Number.isFinite(tempsMs) || tempsMs < 0
  ) return;

  const maximum = salles * pointsParSalle;
  const points = 'points' in valeur ? valeur.points : maximum;
  if (typeof points !== 'number' || !Number.isInteger(points) || points < 0 || points > maximum) return;
  return { salles, tempsMs, points };
}

function classer(scores: ScoreChrono[]) {
  return scores
    .sort((a, b) => b.points - a.points || a.tempsMs - b.tempsMs || b.salles - a.salles)
    .slice(0, tailleClassement);
}

export function lireClassementChrono(): ScoreChrono[] {
  try {
    const scores: unknown = JSON.parse(window.localStorage.getItem(cleClassement) ?? '[]');
    return Array.isArray(scores) ? classer(scores.map(lireScore).filter((score) => score !== undefined)) : [];
  } catch {
    return [];
  }
}

export function enregistrerScoreChrono(score: ScoreChrono, classementCourant: ScoreChrono[]) {
  try {
    const classement = classer([...lireClassementChrono(), score]);
    window.localStorage.setItem(cleClassement, JSON.stringify(classement));
    return classement;
  } catch {
    return classer([...classementCourant, score]);
  }
}

export function formaterChrono(tempsMs: number, precision = false) {
  const secondes = Math.floor(tempsMs / 1000);
  const minutes = Math.floor(secondes / 60);
  const minutesTexte = String(minutes).padStart(2, '0');
  const secondesTexte = String(secondes % 60).padStart(2, '0');
  if (!precision) return `${minutesTexte}:${secondesTexte}`;

  const centiemes = Math.floor((tempsMs % 1000) / 10);
  return `${minutesTexte}:${secondesTexte},${String(centiemes).padStart(2, '0')}`;
}
