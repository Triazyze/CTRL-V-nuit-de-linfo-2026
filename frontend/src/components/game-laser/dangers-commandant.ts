import { dessinerSpriteEnnemi, type ImagesEnnemis } from './sprites-ennemis';

type Terrain = { largeur: number; hauteur: number };
type Zone = {
  type: 'bombe' | 'astrale';
  x: number;
  y: number;
  rayon: number;
  activeA: number;
  expireA: number;
  prochainDegat: number;
};

export type DangersCommandant = {
  zones: Zone[];
  zeppelin?: { depart: number; y: number; sens: 1 | -1 };
};

const dureeVol = 2.4;

export function avancerDangers(dangers: DangersCommandant, temps: number) {
  dangers.zones = dangers.zones.filter((zone) => temps < zone.expireA);
  if (dangers.zeppelin && temps - dangers.zeppelin.depart >= dureeVol) {
    dangers.zeppelin = undefined;
  }
}

export function invoquerDangers(
  dangers: DangersCommandant, phase: number, temps: number, joueurX: number, joueurY: number, terrain: Terrain,
) {
  const astral = phase === 2;
  const rayon = astral ? 56 : 44;
  const marge = rayon + 8;
  const nombre = astral ? 2 : 3;

  for (let index = 0; index < nombre; index += 1) {
    const actif = temps + (astral ? 0.85 : 1.05 + index * 0.22);
    const x = index === 0 ? joueurX : marge + Math.random() * (terrain.largeur - marge * 2);
    const y = index === 0 ? joueurY : marge + Math.random() * (terrain.hauteur - marge * 2);
    dangers.zones.push({
      type: astral ? 'astrale' : 'bombe', x, y, rayon,
      activeA: actif, expireA: actif + (astral ? 3.5 : 0.25), prochainDegat: actif,
    });
  }

  if (!astral) {
    dangers.zeppelin = { depart: temps, y: 58 + Math.random() * 65, sens: Math.random() < 0.5 ? 1 : -1 };
  }
}

export function degatsDangers(
  dangers: DangersCommandant, temps: number, joueurX: number, joueurY: number, rayonJoueur: number,
) {
  let degats = 0;
  for (const zone of dangers.zones) {
    if (temps < zone.prochainDegat || temps >= zone.expireA) continue;

    const dedans = Math.hypot(joueurX - zone.x, joueurY - zone.y) <= zone.rayon + rayonJoueur;
    if (zone.type === 'bombe') {
      zone.prochainDegat = Infinity;
      if (dedans) degats = Math.max(degats, 3);
    } else if (dedans) {
      zone.prochainDegat = temps + 0.75;
      degats = Math.max(degats, 2);
    }
  }
  return degats;
}

export function dessinerDangers(
  contexte: CanvasRenderingContext2D, dangers: DangersCommandant, temps: number, largeur: number, images: ImagesEnnemis,
) {
  contexte.save();
  for (const zone of dangers.zones) {
    const active = temps >= zone.activeA;
    const astrale = zone.type === 'astrale';
    contexte.setLineDash(active ? [] : [5, 5]);
    contexte.beginPath();
    contexte.arc(zone.x, zone.y, zone.rayon, 0, Math.PI * 2);
    contexte.fillStyle = astrale ? (active ? '#8d51f780' : '#873bdb28') : (active ? '#ff8b38a0' : '#ffae492c');
    contexte.strokeStyle = astrale ? '#e2a8ff' : '#ffd28b';
    contexte.lineWidth = active ? 3 : 2;
    contexte.fill();
    contexte.stroke();
  }

  const zeppelin = dangers.zeppelin;
  if (zeppelin) {
    const progression = (temps - zeppelin.depart) / dureeVol;
    const passage = zeppelin.sens === 1 ? progression : 1 - progression;
    const x = -54 + passage * (largeur + 108);
    contexte.translate(x, zeppelin.y);
    contexte.scale(zeppelin.sens, 1);
    dessinerSpriteEnnemi(contexte, images, 'zeppelin', 0, 0, 96);
  }
  contexte.restore();
}
