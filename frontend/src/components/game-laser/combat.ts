import { avancerBoss, blesserBoss, creerBoss, dessinerBoss, tailleBoss, type Boss } from './boss';

export const vieMax = 5;

const armes = {
  standard: { nom: 'Blaster', delai: 0.18, vitesse: 420, angles: [0], duree: 2, couleur: '#ecffff' },
  pompe: { nom: 'Fusil à pompe', delai: 0.64, vitesse: 380, angles: [-0.30, -0.15, 0, 0.15, 0.30], duree: 0.48, couleur: '#ffb36b' },
  laser: { nom: 'Pistolet laser', delai: 0.13, vitesse: 590, angles: [0], duree: 1.5, couleur: '#80f9ff' },
};

export type Arme = keyof typeof armes;
type ArmeAuSol = Exclude<Arme, 'standard'>;

export function nomArme(arme: Arme) {
  return armes[arme].nom;
}

type Mob = {
  type: 'melee' | 'tireur';
  x: number;
  y: number;
  vie: number;
  prochainTir: number;
};

type Projectile = {
  camp: 'joueur' | 'mob';
  x: number;
  y: number;
  vitesseX: number;
  vitesseY: number;
  degats: number;
  expireA: number;
  couleur: string;
};

type Combat = {
  largeur: number;
  hauteur: number;
  temps: number;
  vie: number;
  invulnerableJusqua: number;
  prochainTirJoueur: number;
  mobs: Mob[];
  projectiles: Projectile[];
  arme: Arme;
  ramassage?: { arme: ArmeAuSol; x: number; y: number };
  boss?: Boss;
};

const tailleMob = 28;
const rayonTir = 4;
const porteeContact = 24;

export function creerCombat(largeur: number, hauteur: number): Combat {
  const combat: Combat = {
    largeur,
    hauteur,
    temps: 0,
    vie: vieMax,
    invulnerableJusqua: 0,
    prochainTirJoueur: 0,
    mobs: [],
    projectiles: [],
    arme: 'standard',
  };
  preparerSalleCombat(combat, false, 'pompe');
  return combat;
}

export function preparerSalleCombat(combat: Combat, salleBoss: boolean, armeAuSol?: ArmeAuSol) {
  const { largeur, hauteur } = combat;
  combat.projectiles = [];
  combat.ramassage = armeAuSol ? { arme: armeAuSol, x: largeur * 0.32, y: hauteur * 0.26 } : undefined;
  combat.boss = salleBoss ? creerBoss(largeur * 0.5, hauteur * 0.26, combat.temps) : undefined;
  combat.mobs = salleBoss ? [] : [
    { type: 'melee', x: largeur * 0.22, y: hauteur * 0.65, vie: 2, prochainTir: 0 },
    { type: 'tireur', x: largeur * 0.78, y: hauteur * 0.30, vie: 2, prochainTir: combat.temps + 1.2 },
  ];
}

function ajouterProjectile(
  combat: Combat,
  camp: Projectile['camp'],
  x: number,
  y: number,
  angle: number,
  vitesse: number,
  degats = 1,
  duree = 4,
  couleur = '#ff784f',
) {
  combat.projectiles.push({
    camp, x, y, degats, couleur,
    expireA: combat.temps + duree,
    vitesseX: Math.cos(angle) * vitesse,
    vitesseY: Math.sin(angle) * vitesse,
  });
}

export function tirerJoueur(
  combat: Combat, x: number, y: number, cibleX: number, cibleY: number, degats = 1, cadence = 1,
) {
  if (combat.temps < combat.prochainTirJoueur || (x === cibleX && y === cibleY)) return;

  const arme = armes[combat.arme];
  const direction = Math.atan2(cibleY - y, cibleX - x);
  const couleur = degats > 1 ? '#ffda3d' : arme.couleur;
  for (const angle of arme.angles) {
    ajouterProjectile(combat, 'joueur', x, y, direction + angle, arme.vitesse, degats, arme.duree, couleur);
  }
  combat.prochainTirJoueur = combat.temps + arme.delai / cadence;
}

function blesserJoueur(combat: Combat) {
  if (combat.temps < combat.invulnerableJusqua || combat.vie === 0) return;

  combat.vie -= 1;
  combat.invulnerableJusqua = combat.temps + 0.65;
}

function touche(tir: Projectile, x: number, y: number, taille: number) {
  const demiTaille = taille / 2;
  return Math.abs(tir.x - x) <= demiTaille + rayonTir
    && Math.abs(tir.y - y) <= demiTaille + rayonTir;
}

export function avancerCombat(combat: Combat, joueurX: number, joueurY: number, tailleJoueur: number, secondes: number) {
  combat.temps += secondes;

  const ramassage = combat.ramassage;
  if (ramassage && Math.hypot(joueurX - ramassage.x, joueurY - ramassage.y) <= tailleJoueur) {
    combat.arme = ramassage.arme;
    combat.ramassage = undefined;
    combat.prochainTirJoueur = combat.temps;
  }

  const boss = combat.boss;
  if (boss) {
    const limiteContact = (tailleBoss + tailleJoueur) / 2;
    if (Math.abs(joueurX - boss.x) < limiteContact && Math.abs(joueurY - boss.y) < limiteContact) {
      blesserJoueur(combat);
    }

    const salve = avancerBoss(boss, combat.temps, joueurX, joueurY);
    if (salve) {
      for (const angle of salve.angles) {
        ajouterProjectile(combat, 'mob', boss.x, boss.y, angle, salve.vitesse);
      }
    }
  }

  for (const mob of combat.mobs) {
    if (mob.type === 'melee') {
      const dx = joueurX - mob.x;
      const dy = joueurY - mob.y;
      const distance = Math.hypot(dx, dy);

      const pas = Math.min(95 * secondes, Math.max(0, distance - porteeContact));

      if (pas > 0) {
        mob.x += (dx / distance) * pas;
        mob.y += (dy / distance) * pas;
      }
      if (distance - pas <= porteeContact) blesserJoueur(combat);
    } else if (combat.temps >= mob.prochainTir) {
      const angle = Math.atan2(joueurY - mob.y, joueurX - mob.x);
      ajouterProjectile(combat, 'mob', mob.x, mob.y, angle, 165);
      mob.prochainTir = combat.temps + 1.35;
    }
  }

  combat.projectiles = combat.projectiles.filter((tir) => {
    tir.x += tir.vitesseX * secondes;
    tir.y += tir.vitesseY * secondes;

    if (combat.temps >= tir.expireA || tir.x < 0 || tir.x > combat.largeur || tir.y < 0 || tir.y > combat.hauteur) {
      return false;
    }

    if (tir.camp === 'mob') {
      if (!touche(tir, joueurX, joueurY, tailleJoueur)) return true;

      blesserJoueur(combat);
      return false;
    }

    if (boss && boss.vie > 0 && touche(tir, boss.x, boss.y, tailleBoss)) {
      blesserBoss(boss, tir.degats, combat.temps);
      return false;
    }

    const mob = combat.mobs.find((cible) => cible.vie > 0 && touche(tir, cible.x, cible.y, tailleMob));
    if (!mob) return true;

    mob.vie -= tir.degats;
    return false;
  });

  combat.mobs = combat.mobs.filter((mob) => mob.vie > 0);
  if (boss?.vie === 0) {
    combat.boss = undefined;
    combat.projectiles = combat.projectiles.filter((tir) => tir.camp === 'joueur');
  }
}

export function dessinerCombat(contexte: CanvasRenderingContext2D, combat: Combat) {
  if (combat.boss) dessinerBoss(contexte, combat.boss, combat.temps);

  if (combat.ramassage) {
    const { arme, x, y } = combat.ramassage;
    contexte.fillStyle = armes[arme].couleur;
    contexte.fillRect(x - 9, y - 9, 18, 18);
    contexte.font = '12px system-ui, sans-serif';
    contexte.textAlign = 'center';
    contexte.fillText(nomArme(arme), x, y - 16);
    contexte.textAlign = 'start';
  }

  for (const mob of combat.mobs) {
    contexte.fillStyle = mob.type === 'melee' ? '#f06472' : '#ad8bfa';
    contexte.fillRect(mob.x - tailleMob / 2, mob.y - tailleMob / 2, tailleMob, tailleMob);
    contexte.fillStyle = '#fff1a1';
    contexte.fillRect(mob.x - 3, mob.y - 3, 6, 6);
  }

  for (const tir of combat.projectiles) {
    contexte.fillStyle = tir.couleur;
    contexte.fillRect(tir.x - rayonTir, tir.y - rayonTir, rayonTir * 2, rayonTir * 2);
  }
}
