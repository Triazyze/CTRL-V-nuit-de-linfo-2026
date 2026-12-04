import { dessinerSpriteEnnemi, type ImagesEnnemis } from './sprites-ennemis';

export const tailleBoss = 64;

export const typesBoss = {
  gardien: {
    nom: 'Gardien des archives',
    vieMax: 60,
    degats: 1,
    couleur: '#f57f4e',
    phases: ['Éventail ciblé', 'Frénésie · Éventails et salves circulaires'],
  },
  brute: {
    nom: 'Briseur de mémoire',
    vieMax: 72,
    degats: 2,
    couleur: '#e685bf',
    phases: ['Charges de mêlée', 'Frénésie · Charges et tirs lourds'],
  },
};

export type TypeBoss = keyof typeof typesBoss;

type Salve = { type: 'salve'; angles: number[]; vitesse: number };
type Charge = { type: 'charge'; angle: number; distance: number };

const attaquesBrute = ['chargeCourte', 'chargeLongue', 'eventail', 'cercle'] as const;
type AttaqueBrute = (typeof attaquesBrute)[number];

export type Boss = {
  type: TypeBoss;
  x: number;
  y: number;
  vie: number;
  phase: number;
  prochainTemps: number;
  vulnerableApres: number;
  tour: number;
  attaque: Salve | Charge | null;
  charge: Charge | null;
  derniereAttaqueBrute?: AttaqueBrute;
  destination?: { x: number; y: number };
};

export function creerBoss(type: TypeBoss, x: number, y: number, temps: number): Boss {
  return {
    type, x, y, vie: typesBoss[type].vieMax, phase: 1,
    prochainTemps: temps + (type === 'brute' ? 0.4 : 0.48),
    vulnerableApres: temps, tour: 0, attaque: null, charge: null,
  };
}

export function blesserBoss(boss: Boss, degats: number, temps: number) {
  if (temps < boss.vulnerableApres) return;

  const { phases, vieMax } = typesBoss[boss.type];
  const estBrute = boss.type === 'brute';
  boss.vie = Math.max(0, boss.vie - degats);

  if (boss.vie === 0 && boss.phase < phases.length) {
    boss.vie = vieMax;
    boss.phase += 1;
    boss.attaque = null;
    boss.charge = null;
    boss.tour = 0;
    boss.derniereAttaqueBrute = undefined;
    boss.destination = undefined;
    boss.prochainTemps = temps + (estBrute ? 0.35 : 0.15);
    boss.vulnerableApres = temps + (estBrute ? 1 : 0.85);
  }
}

function preparerAttaqueBrute(boss: Boss, direction: number, distanceJoueur: number, temps: number, cadence: number) {
  const possibles = boss.phase === 1
    ? attaquesBrute.slice(0, 2)
    : attaquesBrute.filter((attaque) => attaque !== boss.derniereAttaqueBrute);
  const attaque = possibles[Math.floor(Math.random() * possibles.length)];
  boss.derniereAttaqueBrute = attaque;

  switch (attaque) {
    case 'chargeCourte':
      boss.attaque = { type: 'charge', angle: direction, distance: Math.min(140, distanceJoueur + 25) };
      boss.prochainTemps = temps + 0.9 / cadence;
      break;
    case 'chargeLongue':
      boss.attaque = { type: 'charge', angle: direction, distance: Math.min(235, distanceJoueur + 55) };
      boss.prochainTemps = temps + 1.2 / cadence;
      break;
    case 'eventail':
      boss.attaque = {
        type: 'salve', angles: [-0.52, -0.26, 0, 0.26, 0.52].map((angle) => direction + angle), vitesse: 145,
      };
      boss.prochainTemps = temps + 0.95 / cadence;
      break;
    case 'cercle':
      boss.attaque = {
        type: 'salve', angles: Array.from({ length: 8 }, (_, index) => direction + (index + 0.5) * Math.PI / 4),
        vitesse: 125,
      };
      boss.prochainTemps = temps + 1.15 / cadence;
      break;
  }
}

function deplacerGardien(boss: Boss, secondes: number, arene: { largeur: number; hauteur: number }) {
  const marge = tailleBoss / 2 + 12;
  boss.destination ??= {
    x: marge + Math.random() * (arene.largeur - marge * 2),
    y: marge + Math.random() * (arene.hauteur * 0.75 - marge),
  };

  const dx = boss.destination.x - boss.x;
  const dy = boss.destination.y - boss.y;
  const distance = Math.hypot(dx, dy);
  const pas = (boss.phase === 2 ? 110 : 90) * secondes;

  if (distance <= pas) {
    boss.x = boss.destination.x;
    boss.y = boss.destination.y;
    boss.destination = undefined;
    return;
  }

  boss.x += (dx / distance) * pas;
  boss.y += (dy / distance) * pas;
}

export function avancerBoss(
  boss: Boss, temps: number, joueurX: number, joueurY: number, secondes: number,
  arene: { largeur: number; hauteur: number },
): Salve | undefined {
  const estBrute = boss.type === 'brute';
  const cadence = estBrute ? 1.5 ** boss.phase : (boss.phase === 2 ? 1.5 * 0.85 : 1.25);

  if (boss.charge) {
    const charge = boss.charge;
    const distance = Math.min(charge.distance, 285 * cadence * secondes);
    const demiTaille = tailleBoss / 2;
    const x = boss.x + Math.cos(charge.angle) * distance;
    const y = boss.y + Math.sin(charge.angle) * distance;
    boss.x = Math.max(demiTaille, Math.min(arene.largeur - demiTaille, x));
    boss.y = Math.max(demiTaille, Math.min(arene.hauteur - demiTaille, y));
    charge.distance -= distance;

    if (charge.distance <= 0) {
      boss.charge = null;
      boss.prochainTemps = temps + 1.1 / cadence;
    }
    return;
  }

  if (temps < boss.prochainTemps) {
    if (!estBrute && !boss.attaque) deplacerGardien(boss, secondes, arene);
    return;
  }

  if (boss.attaque) {
    const attaque = boss.attaque;
    boss.attaque = null;
    boss.tour += 1;

    if (attaque.type === 'charge') {
      boss.charge = attaque;
      return;
    }

    const pause = estBrute ? 1.25 : (boss.phase === 2 ? 0.75 : 0.95);
    boss.prochainTemps = temps + pause / cadence;
    return attaque;
  }

  const dx = joueurX - boss.x;
  const dy = joueurY - boss.y;
  const direction = Math.atan2(dy, dx);

  if (estBrute) {
    preparerAttaqueBrute(boss, direction, Math.hypot(dx, dy), temps, cadence);
    return;
  }

  const cercle = boss.phase === 2 && boss.tour % 2 === 0;
  const decalage = Math.floor(boss.tour / 2) % 2;
  const angles = cercle
    ? Array.from({ length: 12 }, (_, index) => ((index + decalage / 2) * Math.PI) / 6)
    : [-0.36, 0, 0.36].map((angle) => direction + angle);

  boss.attaque = { type: 'salve', angles, vitesse: 180 * cadence };
  boss.prochainTemps = temps + 0.65 / cadence;
}

export function dessinerBoss(
  contexte: CanvasRenderingContext2D, boss: Boss, temps: number, images: ImagesEnnemis,
) {
  const attaque = boss.attaque;
  if (attaque) {
    const charge = attaque.type === 'charge';
    const angles = charge ? [attaque.angle] : attaque.angles;
    const portee = charge ? attaque.distance : 760;
    contexte.save();
    contexte.strokeStyle = charge ? '#ff8cb4' : '#ffda3d';
    contexte.lineWidth = charge ? 12 : 2;
    contexte.setLineDash([6, 8]);
    contexte.beginPath();
    for (const angle of angles) {
      contexte.moveTo(boss.x, boss.y);
      contexte.lineTo(boss.x + Math.cos(angle) * portee, boss.y + Math.sin(angle) * portee);
    }
    contexte.stroke();
    contexte.restore();
  }

  if (dessinerSpriteEnnemi(contexte, images, boss.type, boss.x, boss.y, tailleBoss)) {
    if (temps < boss.vulnerableApres) {
      contexte.strokeStyle = '#fff1a1';
      contexte.lineWidth = 2;
      contexte.strokeRect(boss.x - tailleBoss / 2, boss.y - tailleBoss / 2, tailleBoss, tailleBoss);
    }
    return;
  }

  contexte.fillStyle = temps < boss.vulnerableApres ? '#fff1a1' : typesBoss[boss.type].couleur;
  contexte.fillRect(boss.x - tailleBoss / 2, boss.y - tailleBoss / 2, tailleBoss, tailleBoss);
  contexte.fillStyle = '#462739';
  contexte.fillRect(boss.x - 19, boss.y - 9, 38, 18);
  contexte.fillStyle = '#fff1a1';
  contexte.fillRect(boss.x - 13, boss.y - 3, 26, 6);
}
