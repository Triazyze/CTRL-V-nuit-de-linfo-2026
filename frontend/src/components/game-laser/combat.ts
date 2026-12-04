import {
  avancerBoss, blesserBoss, creerBoss, dessinerBoss, tailleBoss, typesBoss, type Boss, type TypeBoss,
} from './boss';
import { dessinerSpriteEnnemi, type ImagesEnnemis } from './sprites-ennemis';
import { degatsDangers } from './dangers-commandant';
import type { ModeJeu } from './chrono';

export const vieMax = 20;
export type RenfortBoss = 'degats' | 'cadence' | 'vie';

const armes = {
  standard: { nom: 'Glock 17', delai: 0.18, vitesse: 420, angles: [0], duree: 2, couleur: '#f6d590' },
  pompe: { nom: 'Fusil à pompe', delai: 0.64, vitesse: 380, angles: [-0.30, -0.15, 0, 0.15, 0.30], duree: 0.48, couleur: '#ffb36b' },
  laser: { nom: 'Railgun', delai: 0.13 / 1.2 },
  epee: { nom: 'Épée de mémoire', delai: 0.36 },
  noyau: { nom: 'Noyau Zéro', delai: 1.65 },
};

export type Arme = keyof typeof armes;
type ArmeAvecImage = Exclude<Arme, 'noyau'>;
type ArmeAuSol = Exclude<ArmeAvecImage, 'standard'>;
export const armesAuSol: readonly ArmeAuSol[] = ['pompe', 'laser', 'epee'];

export const spritesArmes = {
  standard: { url: '/glock-17.png', x: 150, y: 93, largeur: 1272, hauteur: 861 },
  pompe: { url: '/shotgun.jpeg', x: 84, y: 285, largeur: 1254, hauteur: 222 },
  laser: { url: '/railgun-transparent.png', x: 210, y: 4, largeur: 1360, hauteur: 924 },
  epee: { url: '/epee-memoire.png', x: 30, y: 35, largeur: 2111, hauteur: 653 },
} satisfies Record<ArmeAvecImage, { url: string; x: number; y: number; largeur: number; hauteur: number }>;

export type ImagesArmes = Partial<Record<Arme, HTMLImageElement>>;

export function nomArme(arme: Arme) {
  return armes[arme].nom;
}

const profilsMobs = {
  melee: { vie: 2, degats: 1, taille: 28, vitesse: 95, delai: 0 },
  tireur: { vie: 2, degats: 1, taille: 28, vitesse: 68, delai: 1.35 },
  mastodonte: { vie: 5, degats: 2, taille: 44, vitesse: 55, delai: 0 },
  chien: { vie: 1, degats: 1, taille: 24, vitesse: 165, delai: 0 },
  chat: { vie: 2, degats: 1, taille: 29, vitesse: 115, delai: 0.9 },
};

type TypeMob = keyof typeof profilsMobs;
const mobsInitiaux: readonly TypeMob[] = ['melee', 'tireur', 'chien', 'chat'];
const mobsAvances: readonly TypeMob[] = [...mobsInitiaux, 'mastodonte'];

type Mob = {
  type: TypeMob;
  x: number;
  y: number;
  vie: number;
  degats: number;
  prochainTir: number;
  sensDeplacement: number;
  armeAuMort?: ArmeAuSol;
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
  balle?: true;
  arcEnCiel?: true;
  lourd?: true;
  plasma?: true;
  vague?: { direction: number; cibles: Set<Mob | Boss> };
};

type AttaqueDirigee = { x: number; y: number; direction: number; degats: number };

type Eclair = {
  x: number;
  y: number;
  direction: number;
  distance: number;
  expireA: number;
};

type Combat = {
  largeur: number;
  hauteur: number;
  temps: number;
  vie: number;
  vieMax: number;
  degatsRecus: number;
  bonusDegats: number;
  bonusCadence: number;
  invulnerableJusqua: number;
  prochainTirJoueur: number;
  mobs: Mob[];
  projectiles: Projectile[];
  eclairs: Eclair[];
  explosions: { x: number; y: number; expireA: number }[];
  soins: { x: number; y: number }[];
  tirRailgun?: AttaqueDirigee;
  coupEpee?: AttaqueDirigee;
  coupAffiche?: AttaqueDirigee & { expireA: number };
  prochaineVague: number;
  arme: Arme;
  ramassages: { arme: Arme; x: number; y: number }[];
  noyauDebloque: boolean;
  boss?: Boss;
};

const rayonTir = 4;
const rayonTirLourd = 6;
const rayonPlasma = 10;
const rayonExplosion = 112;
const dureeExplosion = 0.3;
const couleursArcEnCiel = ['#ff6f94', '#ffd86a', '#7df5ab', '#63b9ff', '#ce90ff'];
const porteeEpee = 82;
const angleEpee = Math.PI / 3;
const dureeCoupEpee = 0.2;
const rayonVague = 20;
const delaiVague = 5;
const rayonSoin = 12;
const vieParSoin = 3;
const largeurRamassage = 88;
const hauteurRamassage = 48;

export function creerCombat(largeur: number, hauteur: number): Combat {
  const combat: Combat = {
    largeur,
    hauteur,
    temps: 0,
    vie: vieMax,
    vieMax,
    degatsRecus: 0,
    bonusDegats: 0,
    bonusCadence: 0,
    invulnerableJusqua: 0,
    prochainTirJoueur: 0,
    prochaineVague: 0,
    mobs: [],
    projectiles: [],
    eclairs: [],
    explosions: [],
    soins: [],
    arme: 'standard',
    ramassages: [],
    noyauDebloque: false,
  };
  preparerSalleCombat(combat);
  return combat;
}

export function appliquerRenfortBoss(combat: Combat, renfort: RenfortBoss) {
  switch (renfort) {
    case 'degats':
      combat.bonusDegats += 0.1;
      break;
    case 'cadence':
      combat.bonusCadence += 0.3;
      break;
    case 'vie':
      combat.vieMax += 3;
      combat.vie += 3;
      break;
  }
}

export function preparerSalleCombat(
  combat: Combat, typeBoss?: TypeBoss, sallesApresPremierBoss = 0, arrivee?: { x: number; y: number },
) {
  const { largeur, hauteur } = combat;
  combat.invulnerableJusqua = combat.temps + 0.5;
  combat.projectiles = [];
  combat.eclairs = [];
  combat.explosions = [];
  combat.soins = [];
  combat.tirRailgun = undefined;
  combat.coupEpee = undefined;
  combat.coupAffiche = undefined;
  combat.ramassages = [];
  combat.mobs = [];
  combat.boss = undefined;
  if (typeBoss) {
    const x = largeur / 2 + (arrivee ? Math.sign(largeur / 2 - arrivee.x) * largeur * 0.25 : 0);
    const y = hauteur / 2 + (arrivee ? Math.sign(hauteur / 2 - arrivee.y) : -1) * hauteur * 0.24;
    combat.boss = creerBoss(typeBoss, x, y, combat.temps);
    return;
  }

  const candidats = [0.18, 0.39, 0.61, 0.82].flatMap((colonne) =>
    [0.22, 0.52, 0.8].map((ligne) => ({ x: largeur * colonne, y: hauteur * ligne })),
  );
  const nombre = 2 + Math.floor(Math.random() * 3);
  const positions = arrivee
    ? candidats
      .sort((a, b) => Math.hypot(b.x - arrivee.x, b.y - arrivee.y) - Math.hypot(a.x - arrivee.x, a.y - arrivee.y))
      .slice(0, nombre + 1)
    : candidats.filter(({ x, y }) => Math.hypot(x - largeur / 2, y - hauteur / 2) >= 135);

  function tirerPosition() {
    const [position] = positions.splice(Math.floor(Math.random() * positions.length), 1);
    return {
      x: position.x + (Math.random() - 0.5) * 34,
      y: position.y + (Math.random() - 0.5) * 28,
    };
  }

  const niveauMob = 1 + Math.min(0.75, sallesApresPremierBoss * 0.05);
  const types = sallesApresPremierBoss > 0 ? mobsAvances : mobsInitiaux;
  const nombreMobs = Math.min(positions.length, nombre);
  combat.mobs = Array.from({ length: nombreMobs }, () => {
    const type = types[Math.floor(Math.random() * types.length)];
    const profil = profilsMobs[type];
    return {
      type,
      ...tirerPosition(),
      vie: profil.vie * niveauMob,
      degats: profil.degats * niveauMob,
      prochainTir: combat.temps + (type === 'chat' ? 0.45 : 0.9) + Math.random() * 0.85,
      sensDeplacement: Math.random() < 0.5 ? -1 : 1,
    };
  });

  if (combat.mobs.length && Math.random() < 0.2) {
    const porteur = combat.mobs[Math.floor(Math.random() * combat.mobs.length)];
    porteur.armeAuMort = armesAuSol[Math.floor(Math.random() * armesAuSol.length)];
  }
}

export function ramassageProche(combat: Combat, joueurX: number, joueurY: number, tailleJoueur: number) {
  let plusProche: Combat['ramassages'][number] | undefined;
  let distanceMin = Infinity;
  for (const ramassage of combat.ramassages) {
    const dx = joueurX - ramassage.x;
    const dy = joueurY - ramassage.y;
    if (ramassage.arme === combat.arme ||
      Math.abs(dx) > (largeurRamassage + tailleJoueur) / 2 ||
      Math.abs(dy) > (hauteurRamassage + tailleJoueur) / 2) continue;

    const distance = Math.hypot(dx, dy);
    if (distance < distanceMin) {
      plusProche = ramassage;
      distanceMin = distance;
    }
  }
  return plusProche;
}

export function echangerArme(combat: Combat, joueurX: number, joueurY: number, tailleJoueur: number) {
  if (combat.vie === 0) return false;

  const ramassage = ramassageProche(combat, joueurX, joueurY, tailleJoueur);
  if (!ramassage) return false;

  const armePrecedente = combat.arme;
  combat.arme = ramassage.arme;
  ramassage.arme = armePrecedente;
  return true;
}

export function salleTerminee(combat: Combat) {
  return !combat.boss && combat.mobs.length === 0;
}

export function debloquerNoyau(combat: Combat, mode: ModeJeu | null, salle: number) {
  if (mode !== 'infini' || salle !== 20 || combat.noyauDebloque ||
    combat.vie <= 0 || combat.degatsRecus !== 0 || !salleTerminee(combat)) return false;

  const centreX = combat.largeur / 2;
  const centreY = combat.hauteur / 2;
  const encombre = combat.ramassages.some(({ x, y }) =>
    Math.abs(x - centreX) < largeurRamassage && Math.abs(y - centreY) < hauteurRamassage);
  combat.ramassages.push({ arme: 'noyau', x: centreX + (encombre ? largeurRamassage * 2 : 0), y: centreY });
  combat.noyauDebloque = true;
  return true;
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
  const projectile: Projectile = {
    camp, x, y, degats, couleur,
    expireA: combat.temps + duree,
    vitesseX: Math.cos(angle) * vitesse,
    vitesseY: Math.sin(angle) * vitesse,
  };
  combat.projectiles.push(projectile);
  return projectile;
}

export function tirerJoueur(
  combat: Combat, x: number, y: number, cibleX: number, cibleY: number, degats = 1, cadence = 1,
) {
  if (combat.temps < combat.prochainTirJoueur || (x === cibleX && y === cibleY)) return;

  const arme = armes[combat.arme];
  const degatsActuels = degats * (1 + combat.bonusDegats);
  const direction = Math.atan2(cibleY - y, cibleX - x);
  if (combat.arme === 'laser') {
    combat.tirRailgun = { x, y, direction, degats: degatsActuels * 0.6 };
  } else if (combat.arme === 'epee') {
    combat.coupEpee = { x, y, direction, degats: degatsActuels * 2 };
  } else if (combat.arme === 'noyau') {
    const tir = ajouterProjectile(combat, 'joueur', x, y, direction, 300, degatsActuels * 8, 1, '#aaffdc');
    tir.plasma = true;
  } else {
    const projectile = armes[combat.arme];
    const couleur = degats > 1 ? '#ffda3d' : projectile.couleur;
    for (const angle of projectile.angles) {
      const tir = ajouterProjectile(combat, 'joueur', x, y, direction + angle, projectile.vitesse, degatsActuels, projectile.duree, couleur);
      if (combat.arme === 'standard') tir.balle = true;
    }
  }
  combat.prochainTirJoueur = combat.temps + arme.delai / (cadence * (1 + combat.bonusCadence));
}

export function lancerVagueEpee(
  combat: Combat, x: number, y: number, cibleX: number, cibleY: number, degats = 1,
) {
  if (
    combat.arme !== 'epee' || combat.vie === 0 || combat.temps < combat.prochaineVague ||
    (x === cibleX && y === cibleY)
  ) return;

  const direction = Math.atan2(cibleY - y, cibleX - x);
  const degatsActuels = degats * 2 * (1 + combat.bonusDegats);
  const projectile = ajouterProjectile(combat, 'joueur', x, y, direction, 330, degatsActuels, 1, '#83fce0');
  projectile.vague = { direction, cibles: new Set() };
  combat.prochaineVague = combat.temps + delaiVague;
}

function toucheCone(
  coup: AttaqueDirigee, cible: { x: number; y: number }, rayonCible: number,
) {
  const dx = cible.x - coup.x;
  const dy = cible.y - coup.y;
  const distance = Math.hypot(dx, dy);
  const projection = dx * Math.cos(coup.direction) + dy * Math.sin(coup.direction);
  return distance <= porteeEpee + rayonCible && projection >= distance * Math.cos(angleEpee);
}

function evaluerCoupEpee(combat: Combat) {
  const coup = combat.coupEpee;
  if (!coup) return;
  combat.coupEpee = undefined;

  for (const mob of combat.mobs) {
    if (mob.vie > 0 && toucheCone(coup, mob, profilsMobs[mob.type].taille / 2)) {
      mob.vie -= Math.ceil(coup.degats - 1e-9);
    }
  }
  if (combat.boss && combat.boss.vie > 0 && toucheCone(coup, combat.boss, tailleBoss / 2)) {
    blesserBoss(combat.boss, coup.degats, combat.temps);
  }
  combat.coupAffiche = { ...coup, expireA: combat.temps + dureeCoupEpee };
}

function blesserJoueur(combat: Combat, degats = 1) {
  if (combat.temps < combat.invulnerableJusqua || combat.vie === 0) return;

  const pvPerdus = Math.min(combat.vie, Math.ceil(degats - 1e-9));
  combat.vie -= pvPerdus;
  combat.degatsRecus += pvPerdus;
  combat.invulnerableJusqua = combat.temps + 0.65;
}

function touche(tir: Projectile, x: number, y: number, taille: number) {
  const rayon = tir.plasma ? rayonPlasma : tir.vague ? rayonVague : tir.lourd ? rayonTirLourd : rayonTir;
  const demiTaille = taille / 2;
  return Math.abs(tir.x - x) <= demiTaille + rayon
    && Math.abs(tir.y - y) <= demiTaille + rayon;
}

function exploserPlasma(combat: Combat, tir: Projectile) {
  const x = Math.max(0, Math.min(combat.largeur, tir.x));
  const y = Math.max(0, Math.min(combat.hauteur, tir.y));
  combat.explosions.push({ x, y, expireA: combat.temps + dureeExplosion });

  const boss = combat.boss;
  if (boss && boss.vie > 0 && Math.hypot(boss.x - x, boss.y - y) <= rayonExplosion + tailleBoss / 2) {
    blesserBoss(boss, tir.degats, combat.temps);
  }

  for (const mob of combat.mobs) {
    if (mob.vie > 0 && Math.hypot(mob.x - x, mob.y - y) <= rayonExplosion + profilsMobs[mob.type].taille / 2) {
      mob.vie -= Math.ceil(tir.degats - 1e-9);
    }
  }
}

function intervalleRayon(depart: number, direction: number, centre: number, rayon: number) {
  const minimum = centre - rayon;
  const maximum = centre + rayon;
  if (Math.abs(direction) < 0.000001) {
    return depart >= minimum && depart <= maximum ? [-Infinity, Infinity] : [Infinity, -Infinity];
  }
  const debut = (minimum - depart) / direction;
  const fin = (maximum - depart) / direction;
  return [Math.min(debut, fin), Math.max(debut, fin)];
}

function evaluerTirRailgun(combat: Combat) {
  const tir = combat.tirRailgun;
  if (!tir) return;
  combat.tirRailgun = undefined;

  const dx = Math.cos(tir.direction);
  const dy = Math.sin(tir.direction);
  const murX = dx > 0 ? combat.largeur : 0;
  const murY = dy > 0 ? combat.hauteur : 0;
  let distance = Math.min(
    Math.abs(dx) < 0.000001 ? Infinity : (murX - tir.x) / dx,
    Math.abs(dy) < 0.000001 ? Infinity : (murY - tir.y) / dy,
  );
  let cible: Mob | Boss | undefined;

  const ennemis = combat.boss ? [combat.boss, ...combat.mobs] : combat.mobs;
  for (const ennemi of ennemis) {
    if (ennemi.vie <= 0) continue;
    const rayon = ('phase' in ennemi ? tailleBoss : profilsMobs[ennemi.type].taille) / 2;
    const [entreeX, sortieX] = intervalleRayon(tir.x, dx, ennemi.x, rayon);
    const [entreeY, sortieY] = intervalleRayon(tir.y, dy, ennemi.y, rayon);
    const entree = Math.max(0, entreeX, entreeY);
    const sortie = Math.min(sortieX, sortieY);

    if (entree <= sortie && entree <= distance) {
      cible = ennemi;
      distance = entree;
    }
  }

  if (cible && 'phase' in cible) {
    blesserBoss(cible, tir.degats, combat.temps);
  } else if (cible) {
    cible.vie -= Math.ceil(tir.degats - 1e-9);
  }

  combat.eclairs.push({ x: tir.x, y: tir.y, direction: tir.direction, distance, expireA: combat.temps + 0.11 });
}

function deplacerTireur(combat: Combat, mob: Mob, joueurX: number, joueurY: number, secondes: number) {
  const dx = joueurX - mob.x;
  const dy = joueurY - mob.y;
  const distance = Math.hypot(dx, dy);
  const versX = distance > 0 ? dx / distance : 1;
  const versY = distance > 0 ? dy / distance : 0;
  const estChat = mob.type === 'chat';
  const recule = distance < (estChat ? 145 : 110);
  const radial = recule ? -1 : Number(!estChat && distance > 200);
  const lateral = mob.sensDeplacement * (estChat && recule ? 0.35 : 1);
  const directionX = versX * radial - versY * lateral;
  const directionY = versY * radial + versX * lateral;

  const { taille, vitesse } = profilsMobs[mob.type];
  const marge = taille / 2;
  const pas = vitesse * secondes;
  const longueur = Math.hypot(directionX, directionY);
  const x = Math.max(marge, Math.min(combat.largeur - marge, mob.x + (directionX / longueur) * pas));
  const y = Math.max(marge, Math.min(combat.hauteur - marge, mob.y + (directionY / longueur) * pas));
  if (Math.hypot(x - mob.x, y - mob.y) < pas * 0.4) mob.sensDeplacement *= -1;
  mob.x = x;
  mob.y = y;
}

export function avancerCombat(combat: Combat, joueurX: number, joueurY: number, tailleJoueur: number, secondes: number) {
  combat.temps += secondes;
  combat.explosions = combat.explosions.filter(({ expireA }) => expireA > combat.temps);

  if (combat.vie > 0 && combat.vie < combat.vieMax) {
    combat.soins = combat.soins.filter((soin) => {
      const distance = Math.hypot(joueurX - soin.x, joueurY - soin.y);
      if (combat.vie === combat.vieMax || distance > rayonSoin + tailleJoueur / 2) return true;

      combat.vie = Math.min(combat.vieMax, combat.vie + vieParSoin);
      return false;
    });
  }

  evaluerTirRailgun(combat);
  evaluerCoupEpee(combat);
  if (combat.coupAffiche && combat.temps >= combat.coupAffiche.expireA) combat.coupAffiche = undefined;
  combat.eclairs = combat.eclairs.filter((eclair) => combat.temps < eclair.expireA);

  const boss = combat.boss;
  if (boss && boss.vie > 0) {
    const salve = avancerBoss(boss, combat.temps, joueurX, joueurY, secondes, combat);
    if (boss.dangers) {
      const impact = degatsDangers(boss.dangers, combat.temps, joueurX, joueurY, tailleJoueur / 2);
      if (impact > 0) blesserJoueur(combat, impact);
    }
    const degats = typesBoss[boss.type].degats;
    const limiteContact = (tailleBoss + tailleJoueur) / 2;
    if (Math.abs(joueurX - boss.x) < limiteContact && Math.abs(joueurY - boss.y) < limiteContact) {
      blesserJoueur(combat, degats);
    }

    if (salve) {
      for (const angle of salve.angles) {
        const tir = ajouterProjectile(combat, 'mob', boss.x, boss.y, angle, salve.vitesse, degats);
        if (boss.type === 'brute' || boss.phase === 2) {
          tir.lourd = true;
          tir.couleur = '#ff668b';
        }
      }
    }
  }

  for (const mob of combat.mobs) {
    if (mob.vie <= 0) continue;
    const profil = profilsMobs[mob.type];
    if (profil.delai === 0) {
      const dx = joueurX - mob.x;
      const dy = joueurY - mob.y;
      const distance = Math.hypot(dx, dy);

      const porteeContact = (profil.taille + tailleJoueur) / 2 - 2;
      const pas = Math.min(profil.vitesse * secondes, Math.max(0, distance - porteeContact));

      if (pas > 0) {
        mob.x += (dx / distance) * pas;
        mob.y += (dy / distance) * pas;
      }
      if (distance - pas <= porteeContact) blesserJoueur(combat, mob.degats);
      continue;
    }

    deplacerTireur(combat, mob, joueurX, joueurY, secondes);
    if (combat.temps >= mob.prochainTir) {
      const angle = Math.atan2(joueurY - mob.y, joueurX - mob.x);
      const tir = ajouterProjectile(combat, 'mob', mob.x, mob.y, angle, 165, mob.degats);
      if (mob.type === 'chat') tir.arcEnCiel = true;
      mob.prochainTir = combat.temps + profil.delai;
    }
  }

  combat.projectiles = combat.projectiles.filter((tir) => {
    tir.x += tir.vitesseX * secondes;
    tir.y += tir.vitesseY * secondes;

    const tirTermine = combat.temps >= tir.expireA || tir.x < 0 || tir.x > combat.largeur ||
      tir.y < 0 || tir.y > combat.hauteur;
    if (tir.plasma) {
      const toucheBoss = boss && boss.vie > 0 && touche(tir, boss.x, boss.y, tailleBoss);
      const toucheMob = combat.mobs.some((mob) => mob.vie > 0 && touche(tir, mob.x, mob.y, profilsMobs[mob.type].taille));
      if (!tirTermine && !toucheBoss && !toucheMob) return true;

      exploserPlasma(combat, tir);
      return false;
    }

    if (tirTermine) {
      return false;
    }

    if (tir.camp === 'mob') {
      if (tir.lourd && combat.arme === 'epee' && combat.coupAffiche && toucheCone(combat.coupAffiche, tir, rayonTirLourd)) {
        tir.camp = 'joueur';
        tir.vitesseX = -tir.vitesseX;
        tir.vitesseY = -tir.vitesseY;
        tir.expireA = Math.max(tir.expireA, combat.temps + 2);
        tir.couleur = '#7dffe6';
        return true;
      }

      if (!touche(tir, joueurX, joueurY, tailleJoueur)) return true;

      blesserJoueur(combat, tir.degats);
      return false;
    }

    const vague = tir.vague;
    if (boss && boss.vie > 0 && !vague?.cibles.has(boss) && touche(tir, boss.x, boss.y, tailleBoss)) {
      blesserBoss(boss, tir.degats, combat.temps);
      vague?.cibles.add(boss);
      return !!vague;
    }

    for (const mob of combat.mobs) {
      if (mob.vie <= 0 || vague?.cibles.has(mob) || !touche(tir, mob.x, mob.y, profilsMobs[mob.type].taille)) continue;

      mob.vie -= Math.ceil(tir.degats - 1e-9);
      if (!vague) return false;
      vague.cibles.add(mob);
    }

    return true;
  });

  combat.mobs = combat.mobs.filter((mob) => {
    if (mob.vie > 0) return true;

    if (Math.random() < 0.2) {
      const y = mob.armeAuMort ? mob.y + (mob.y < combat.hauteur / 2 ? 44 : -44) : mob.y;
      combat.soins.push({
        x: Math.max(rayonSoin, Math.min(combat.largeur - rayonSoin, mob.x)),
        y: Math.max(rayonSoin, Math.min(combat.hauteur - rayonSoin, y)),
      });
    }

    if (mob.armeAuMort) {
      const margeX = largeurRamassage / 2;
      const margeY = hauteurRamassage / 2 + 18;
      combat.ramassages.push({
        arme: mob.armeAuMort,
        x: Math.max(margeX, Math.min(combat.largeur - margeX, mob.x)),
        y: Math.max(margeY, Math.min(combat.hauteur - hauteurRamassage / 2, mob.y)),
      });
    }
    return false;
  });
  if (boss?.vie === 0) {
    combat.boss = undefined;
    combat.projectiles = combat.projectiles.filter((tir) => tir.camp === 'joueur');
  }
}

function dessinerEclair(contexte: CanvasRenderingContext2D, eclair: Eclair, temps: number) {
  contexte.save();
  contexte.translate(eclair.x, eclair.y);
  contexte.rotate(eclair.direction);
  contexte.globalAlpha = Math.min(1, (eclair.expireA - temps) / 0.11);
  const segments = Math.max(2, Math.ceil(eclair.distance / 20));
  contexte.beginPath();
  contexte.moveTo(0, 0);
  for (let segment = 1; segment < segments; segment += 1) {
    const hauteur = segment % 2 === 0 ? 5 : -5;
    contexte.lineTo((segment * eclair.distance) / segments, hauteur);
  }
  contexte.lineTo(eclair.distance, 0);
  contexte.lineJoin = 'round';
  contexte.strokeStyle = '#2792ff';
  contexte.shadowColor = '#46afff';
  contexte.shadowBlur = 12;
  contexte.lineWidth = 6;
  contexte.stroke();
  contexte.strokeStyle = '#caeeff';
  contexte.shadowBlur = 0;
  contexte.lineWidth = 2;
  contexte.stroke();
  contexte.restore();
}

let contourPompe: Path2D | undefined;

export function dessinerSpriteArme(
  contexte: CanvasRenderingContext2D, arme: Arme, image: HTMLImageElement | undefined,
  x: number, y: number, largeurMax: number, hauteurMax: number,
) {
  if (arme === 'noyau') {
    const rayon = Math.min(largeurMax / 2.8, hauteurMax / 2.4);
    contexte.save();
    contexte.translate(x, y);
    contexte.fillStyle = '#172d35';
    contexte.strokeStyle = '#6debbc';
    contexte.lineWidth = 2;
    contexte.beginPath();
    for (let sommet = 0; sommet < 6; sommet += 1) {
      const angle = sommet * Math.PI / 3;
      contexte.lineTo(rayon * Math.cos(angle), rayon * Math.sin(angle));
    }
    contexte.closePath();
    contexte.fill();
    contexte.stroke();
    contexte.beginPath();
    contexte.ellipse(0, 0, rayon * 1.25, rayon * 0.44, -0.3, 0, Math.PI * 2);
    contexte.stroke();
    contexte.beginPath();
    contexte.arc(0, 0, rayon * 0.42, 0, Math.PI * 2);
    contexte.fillStyle = '#c9ffe8';
    contexte.shadowColor = '#54ffc3';
    contexte.shadowBlur = 12;
    contexte.fill();
    contexte.restore();
    return;
  }

  if (!image?.complete || !image.naturalWidth) return;

  const sprite = spritesArmes[arme];
  const ratio = Math.min(largeurMax / sprite.largeur, hauteurMax / sprite.hauteur);

  contexte.save();
  contexte.translate(x - (sprite.x + sprite.largeur / 2) * ratio, y - (sprite.y + sprite.hauteur / 2) * ratio);
  contexte.scale(ratio, ratio);
  if (arme === 'pompe') {
    // Contour dans les coordonnées du JPEG, avec l’ouverture du pontet.
    contourPompe ??= new Path2D(
      'M94 373 Q98 367 122 365 L293 353 Q312 352 327 357 Q344 364 363 354 ' +
      'L413 328 Q449 307 482 306 L657 307 L663 312 L1258 322 ' +
      'Q1267 317 1275 306 Q1284 293 1295 293 Q1307 293 1317 318 ' +
      'L1325 321 Q1331 325 1331 336 Q1331 348 1328 352 L1162 352 ' +
      'Q1168 356 1167 371 Q1164 387 1153 391 L1081 394 ' +
      'Q1070 406 1047 405 L875 403 Q859 401 858 389 L552 389 ' +
      'L527 404 Q506 421 490 420 L467 419 Q451 419 445 407 L438 388 ' +
      'Q410 389 391 398 Q370 413 356 443 Q334 445 312 439 Q298 434 280 443 ' +
      'L120 493 Q108 498 96 499 Q90 498 93 473 Z ' +
      'M471 391 Q484 384 499 391 Q511 396 509 405 Q503 415 491 416 L475 415 ' +
      'Q467 409 468 401 Q468 396 471 391 Z ' +
      'M454 393 Q457 389 462 390 L460 400 Q457 408 466 415 ' +
      'Q456 416 453 407 Q451 400 454 393 Z',
    );
    contexte.clip(contourPompe, 'evenodd');
  }

  contexte.drawImage(image, sprite.x, sprite.y, sprite.largeur, sprite.hauteur,
    sprite.x, sprite.y, sprite.largeur, sprite.hauteur);
  contexte.restore();
}

export function dessinerCombat(
  contexte: CanvasRenderingContext2D, combat: Combat, images: ImagesArmes, ennemis: ImagesEnnemis,
) {
  if (combat.boss) dessinerBoss(contexte, combat.boss, combat.temps, ennemis, combat.largeur);

  for (const soin of combat.soins) {
    contexte.beginPath();
    contexte.arc(soin.x, soin.y, rayonSoin, 0, Math.PI * 2);
    contexte.fillStyle = '#14543d';
    contexte.fill();
    contexte.strokeStyle = '#70f5a8';
    contexte.lineWidth = 2;
    contexte.stroke();
    contexte.fillStyle = '#a4ffbf';
    contexte.fillRect(soin.x - 6, soin.y - 2, 12, 4);
    contexte.fillRect(soin.x - 2, soin.y - 6, 4, 12);
  }

  for (const { arme, x, y } of combat.ramassages) {
    const bordHaut = y - hauteurRamassage / 2;
    const couleursRamassage = {
      standard: '#9dc8db', pompe: '#b88463', laser: '#5c9cae', epee: '#83d7ba', noyau: '#aaffdc',
    };
    contexte.strokeStyle = couleursRamassage[arme];
    contexte.lineWidth = 1;
    contexte.beginPath();
    contexte.ellipse(x, y + hauteurRamassage / 2 - 3, 32, 5, 0, 0, Math.PI * 2);
    contexte.stroke();
    dessinerSpriteArme(contexte, arme, images[arme], x, y, largeurRamassage, hauteurRamassage);
    contexte.fillStyle = '#edf7fc';
    contexte.font = '12px system-ui, sans-serif';
    contexte.textAlign = 'center';
    contexte.fillText(nomArme(arme), x, bordHaut - 6);
    contexte.textAlign = 'start';
  }

  for (const mob of combat.mobs) {
    const tailleMob = profilsMobs[mob.type].taille;
    if (dessinerSpriteEnnemi(contexte, ennemis, mob.type, mob.x, mob.y, tailleMob + 4)) continue;

    contexte.fillStyle = mob.type === 'melee' ? '#f06472' : '#ad8bfa';
    contexte.fillRect(mob.x - tailleMob / 2, mob.y - tailleMob / 2, tailleMob, tailleMob);
    contexte.fillStyle = '#fff1a1';
    contexte.fillRect(mob.x - 3, mob.y - 3, 6, 6);
  }

  for (const eclair of combat.eclairs) {
    dessinerEclair(contexte, eclair, combat.temps);
  }

  const coup = combat.coupAffiche;
  if (coup) {
    contexte.save();
    contexte.globalAlpha = (coup.expireA - combat.temps) / dureeCoupEpee;
    contexte.fillStyle = '#83fce045';
    contexte.beginPath();
    contexte.moveTo(coup.x, coup.y);
    contexte.arc(coup.x, coup.y, porteeEpee, coup.direction - angleEpee, coup.direction + angleEpee);
    contexte.closePath();
    contexte.fill();
    contexte.strokeStyle = '#d4fff2';
    contexte.lineWidth = 5;
    contexte.beginPath();
    contexte.arc(coup.x, coup.y, porteeEpee, coup.direction - angleEpee, coup.direction + angleEpee);
    contexte.stroke();
    contexte.restore();
  }

  for (const { x, y, expireA } of combat.explosions) {
    const reste = (expireA - combat.temps) / dureeExplosion;
    contexte.save();
    contexte.globalAlpha = reste;
    contexte.fillStyle = '#46ef9e50';
    contexte.strokeStyle = '#baffdf';
    contexte.lineWidth = 3;
    contexte.beginPath();
    contexte.arc(x, y, rayonExplosion * (1 - 0.75 * reste), 0, Math.PI * 2);
    contexte.fill();
    contexte.stroke();
    contexte.restore();
  }

  for (const tir of combat.projectiles) {
    if (tir.plasma) {
      contexte.save();
      contexte.fillStyle = tir.couleur;
      contexte.shadowColor = '#4dffa3';
      contexte.shadowBlur = 15;
      contexte.beginPath();
      contexte.arc(tir.x, tir.y, rayonPlasma, 0, Math.PI * 2);
      contexte.fill();
      contexte.restore();
    } else if (tir.vague) {
      contexte.save();
      contexte.strokeStyle = tir.couleur;
      contexte.lineWidth = 6;
      contexte.beginPath();
      contexte.arc(tir.x, tir.y, rayonVague, tir.vague.direction - 1.2, tir.vague.direction + 1.2);
      contexte.stroke();
      contexte.restore();
    } else if (tir.arcEnCiel) {
      contexte.save();
      contexte.translate(tir.x, tir.y);
      contexte.rotate(Math.atan2(tir.vitesseY, tir.vitesseX));
      contexte.lineWidth = 1.5;
      couleursArcEnCiel.forEach((couleur, index) => {
        contexte.beginPath();
        contexte.strokeStyle = couleur;
        contexte.arc(-3, 0, 3 + index * 1.3, -1.15, 1.15);
        contexte.stroke();
      });
      contexte.restore();
    } else if (tir.balle) {
      contexte.save();
      contexte.translate(tir.x, tir.y);
      contexte.rotate(Math.atan2(tir.vitesseY, tir.vitesseX));
      contexte.fillStyle = '#a96936';
      contexte.fillRect(-6, -2.5, 6, 5);
      contexte.fillStyle = tir.couleur;
      contexte.beginPath();
      contexte.moveTo(-2, -2.5);
      contexte.lineTo(3, -2.5);
      contexte.quadraticCurveTo(8, 0, 3, 2.5);
      contexte.lineTo(-2, 2.5);
      contexte.fill();
      contexte.fillStyle = '#fff6db';
      contexte.fillRect(-1, -2, 4, 1);
      contexte.restore();
    } else {
      contexte.fillStyle = tir.couleur;
      contexte.beginPath();
      const rayon = tir.lourd ? rayonTirLourd : (tir.camp === 'mob' ? rayonTir : 3.5);
      contexte.arc(tir.x, tir.y, rayon, 0, Math.PI * 2);
      contexte.fill();
      if (tir.camp === 'mob' || tir.lourd) {
        contexte.fillStyle = '#ffe4bb';
        contexte.beginPath();
        contexte.arc(tir.x, tir.y, tir.lourd ? 2.5 : 1.5, 0, Math.PI * 2);
        contexte.fill();
      }
    }
  }
}
