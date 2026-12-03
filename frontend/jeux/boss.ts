export const vieBossMax = 42;
export const tailleBoss = 64;

type Phase = 1 | 2 | 3;
type Salve = { angles: number[]; vitesse: number };

export type Boss = {
  x: number;
  y: number;
  vie: number;
  phase: Phase;
  prochainTemps: number;
  vulnerableApres: number;
  tour: number;
  salve: Salve | null;
};

export function creerBoss(x: number, y: number, temps: number): Boss {
  return {
    x, y, vie: vieBossMax, phase: 1, prochainTemps: temps + 0.6,
    vulnerableApres: temps, tour: 0, salve: null,
  };
}

export function blesserBoss(boss: Boss, degats: number, temps: number) {
  if (temps < boss.vulnerableApres) return;

  const seuil = (3 - boss.phase) * (vieBossMax / 3);
  boss.vie = Math.max(seuil, boss.vie - degats);

  if (boss.vie === seuil && boss.phase < 3) {
    boss.phase = boss.phase === 1 ? 2 : 3;
    boss.salve = null;
    boss.tour = 0;
    boss.prochainTemps = temps + 0.15;
    boss.vulnerableApres = temps + 0.85;
  }
}

export function avancerBoss(boss: Boss, temps: number, joueurX: number, joueurY: number) {
  if (temps < boss.prochainTemps) return;

  if (boss.salve) {
    const salve = boss.salve;
    boss.salve = null;
    boss.tour += 1;
    boss.prochainTemps = temps + (boss.phase === 3 ? 0.55 : 0.95);
    return salve;
  }

  const cercle = boss.phase === 2 || (boss.phase === 3 && boss.tour % 2 === 0);
  const direction = Math.atan2(joueurY - boss.y, joueurX - boss.x);
  const decalage = Math.floor(boss.tour / (boss.phase === 3 ? 2 : 1)) % 2;
  const angles = cercle
    ? Array.from({ length: 12 }, (_, index) => ((index + decalage / 2) * Math.PI) / 6)
    : [-0.36, 0, 0.36].map((angle) => direction + angle);

  boss.salve = { angles, vitesse: boss.phase === 3 ? 235 : 180 };
  boss.prochainTemps = temps + 0.65;
}

export function dessinerBoss(contexte: CanvasRenderingContext2D, boss: Boss, temps: number) {
  if (boss.salve) {
    contexte.strokeStyle = '#ffda3d';
    contexte.lineWidth = 2;
    contexte.setLineDash([6, 8]);
    contexte.beginPath();
    for (const angle of boss.salve.angles) {
      contexte.moveTo(boss.x, boss.y);
      contexte.lineTo(boss.x + Math.cos(angle) * 760, boss.y + Math.sin(angle) * 760);
    }
    contexte.stroke();
    contexte.setLineDash([]);
  }

  contexte.fillStyle = temps < boss.vulnerableApres ? '#fff1a1' : '#f57f4e';
  contexte.fillRect(boss.x - tailleBoss / 2, boss.y - tailleBoss / 2, tailleBoss, tailleBoss);
  contexte.fillStyle = '#462739';
  contexte.fillRect(boss.x - 19, boss.y - 9, 38, 18);
  contexte.fillStyle = '#fff1a1';
  contexte.fillRect(boss.x - 13, boss.y - 3, 26, 6);
}
