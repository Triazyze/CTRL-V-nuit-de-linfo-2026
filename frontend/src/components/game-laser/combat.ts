import {
  avancerBoss, blesserBoss, creerBoss, dessinerBoss, tailleBoss, typesBoss, type Boss, type TypeBoss,
} from './boss';

export const vieMax = 20;

const armes = {
  standard: { nom: 'Blaster', delai: 0.18, vitesse: 420, angles: [0], duree: 2, couleur: '#ecffff' },
  pompe: { nom: 'Fusil à pompe', delai: 0.64, vitesse: 380, angles: [-0.30, -0.15, 0, 0.15, 0.30], duree: 0.48, couleur: '#ffb36b' },
  laser: { nom: 'Railgun', delai: 0.13 },
  epee: { nom: 'Épée de mémoire', delai: 0.36 },
};

export type Arme = keyof typeof armes;
type ArmeAuSol = Exclude<Arme, 'standard'>;
export const armesAuSol: readonly ArmeAuSol[] = ['pompe', 'laser', 'epee'];

export const spritesArmes = {
  pompe: { url: '/shotgun.jpeg', x: 54, y: 222, largeur: 1296, hauteur: 332 },
  laser: { url: '/railgun-transparent.png', x: 210, y: 4, largeur: 1360, hauteur: 924 },
  epee: { url: '/epee-memoire.png', x: 30, y: 35, largeur: 2111, hauteur: 653 },
} satisfies Record<ArmeAuSol, { url: string; x: number; y: number; largeur: number; hauteur: number }>;

export type ImagesArmes = Partial<Record<ArmeAuSol, HTMLImageElement>>;

export function nomArme(arme: Arme) {
  return armes[arme].nom;
}

type Mob = {
  type: 'melee' | 'tireur';
  x: number;
  y: number;
  vie: number;
  prochainTir: number;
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
  invulnerableJusqua: number;
  prochainTirJoueur: number;
  mobs: Mob[];
  projectiles: Projectile[];
  eclairs: Eclair[];
  tirRailgun?: AttaqueDirigee;
  coupEpee?: AttaqueDirigee;
  coupAffiche?: AttaqueDirigee & { expireA: number };
  prochaineVague: number;
  arme: Arme;
  ramassage?: { arme: ArmeAuSol; x: number; y: number };
  boss?: Boss;
};

const tailleMob = 28;
const rayonTir = 4;
const porteeContact = 24;
const porteeEpee = 53;
const angleEpee = 1.05;
const rayonVague = 20;
const delaiVague = 5;
const largeurRamassage = 88;
const hauteurRamassage = 48;

export function creerCombat(largeur: number, hauteur: number): Combat {
  const combat: Combat = {
    largeur,
    hauteur,
    temps: 0,
    vie: vieMax,
    invulnerableJusqua: 0,
    prochainTirJoueur: 0,
    prochaineVague: 0,
    mobs: [],
    projectiles: [],
    eclairs: [],
    arme: 'standard',
  };
  preparerSalleCombat(combat);
  return combat;
}

export function preparerSalleCombat(combat: Combat, typeBoss?: TypeBoss) {
  const { largeur, hauteur } = combat;
  combat.projectiles = [];
  combat.eclairs = [];
  combat.tirRailgun = undefined;
  combat.coupEpee = undefined;
  combat.coupAffiche = undefined;
  combat.ramassage = undefined;
  combat.mobs = [];
  combat.boss = typeBoss ? creerBoss(typeBoss, largeur * 0.5, hauteur * 0.26, combat.temps) : undefined;
  if (combat.boss) return;

  // Les points sont espacés et la zone autour du joueur reste libre au départ.
  const positions = [0.18, 0.39, 0.61, 0.82].flatMap((colonne) =>
    [0.22, 0.52, 0.8].map((ligne) => ({ x: largeur * colonne, y: hauteur * ligne })),
  ).filter(({ x, y }) => Math.hypot(x - largeur / 2, y - hauteur / 2) >= 135);

  function tirerPosition() {
    const [position] = positions.splice(Math.floor(Math.random() * positions.length), 1);
    return {
      x: position.x + (Math.random() - 0.5) * 34,
      y: position.y + (Math.random() - 0.5) * 28,
    };
  }

  const nombreMobs = Math.min(positions.length, 2 + Math.floor(Math.random() * 3));
  combat.mobs = Array.from({ length: nombreMobs }, () => ({
    type: Math.random() < 0.5 ? 'melee' : 'tireur',
    ...tirerPosition(),
    vie: 2,
    prochainTir: combat.temps + 0.9 + Math.random() * 0.85,
  }));

  if (combat.mobs.length && Math.random() < 0.2) {
    const porteur = combat.mobs[Math.floor(Math.random() * combat.mobs.length)];
    porteur.armeAuMort = armesAuSol[Math.floor(Math.random() * armesAuSol.length)];
  }
}

export function salleTerminee(combat: Combat) {
  return !combat.boss && combat.mobs.length === 0;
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
  const direction = Math.atan2(cibleY - y, cibleX - x);
  if (combat.arme === 'laser') {
    combat.tirRailgun = { x, y, direction, degats: degats / 2 };
  } else if (combat.arme === 'epee') {
    combat.coupEpee = { x, y, direction, degats: degats * 2 };
  } else {
    const projectile = armes[combat.arme];
    const couleur = degats > 1 ? '#ffda3d' : projectile.couleur;
    for (const angle of projectile.angles) {
      ajouterProjectile(combat, 'joueur', x, y, direction + angle, projectile.vitesse, degats, projectile.duree, couleur);
    }
  }
  combat.prochainTirJoueur = combat.temps + arme.delai / cadence;
}

export function lancerVagueEpee(
  combat: Combat, x: number, y: number, cibleX: number, cibleY: number, degats = 1,
) {
  if (
    combat.arme !== 'epee' || combat.vie === 0 || combat.temps < combat.prochaineVague ||
    (x === cibleX && y === cibleY)
  ) return;

  const direction = Math.atan2(cibleY - y, cibleX - x);
  const projectile = ajouterProjectile(combat, 'joueur', x, y, direction, 330, degats * 2, 1, '#83fce0');
  projectile.vague = { direction, cibles: new Set() };
  combat.prochaineVague = combat.temps + delaiVague;
}

function evaluerCoupEpee(combat: Combat) {
  const coup = combat.coupEpee;
  if (!coup) return;
  combat.coupEpee = undefined;

  const dansLaPortee = (cible: Mob | Boss, demiTaille: number) => {
    const dx = cible.x - coup.x;
    const dy = cible.y - coup.y;
    const distance = Math.hypot(dx, dy);
    const projection = dx * Math.cos(coup.direction) + dy * Math.sin(coup.direction);
    return distance <= porteeEpee + demiTaille && projection >= distance * Math.cos(angleEpee);
  };

  for (const mob of combat.mobs) {
    if (mob.vie > 0 && dansLaPortee(mob, tailleMob / 2)) mob.vie -= coup.degats;
  }
  if (combat.boss && combat.boss.vie > 0 && dansLaPortee(combat.boss, tailleBoss / 2)) {
    blesserBoss(combat.boss, coup.degats, combat.temps);
  }
  combat.coupAffiche = { ...coup, expireA: combat.temps + 0.14 };
}

function blesserJoueur(combat: Combat, degats = 1) {
  if (combat.temps < combat.invulnerableJusqua || combat.vie === 0) return;

  combat.vie = Math.max(0, combat.vie - degats);
  combat.invulnerableJusqua = combat.temps + 0.65;
}

function touche(tir: Projectile, x: number, y: number, taille: number) {
  const rayon = tir.vague ? rayonVague : rayonTir;
  const demiTaille = taille / 2;
  return Math.abs(tir.x - x) <= demiTaille + rayon
    && Math.abs(tir.y - y) <= demiTaille + rayon;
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
    const rayon = ('phase' in ennemi ? tailleBoss : tailleMob) / 2;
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
    cible.vie -= tir.degats;
  }

  combat.eclairs.push({ x: tir.x, y: tir.y, direction: tir.direction, distance, expireA: combat.temps + 0.11 });
}

export function avancerCombat(combat: Combat, joueurX: number, joueurY: number, tailleJoueur: number, secondes: number) {
  combat.temps += secondes;

  const ramassage = combat.ramassage;
  if (
    ramassage &&
    Math.abs(joueurX - ramassage.x) <= (largeurRamassage + tailleJoueur) / 2 &&
    Math.abs(joueurY - ramassage.y) <= (hauteurRamassage + tailleJoueur) / 2
  ) {
    combat.arme = ramassage.arme;
    combat.ramassage = undefined;
    combat.prochainTirJoueur = combat.temps;
  }

  evaluerTirRailgun(combat);
  evaluerCoupEpee(combat);
  if (combat.coupAffiche && combat.temps >= combat.coupAffiche.expireA) combat.coupAffiche = undefined;
  combat.eclairs = combat.eclairs.filter((eclair) => combat.temps < eclair.expireA);

  const boss = combat.boss;
  if (boss && boss.vie > 0) {
    const salve = avancerBoss(boss, combat.temps, joueurX, joueurY, secondes, combat);
    const degats = typesBoss[boss.type].degats;
    const limiteContact = (tailleBoss + tailleJoueur) / 2;
    if (Math.abs(joueurX - boss.x) < limiteContact && Math.abs(joueurY - boss.y) < limiteContact) {
      blesserJoueur(combat, degats);
    }

    if (salve) {
      for (const angle of salve.angles) {
        ajouterProjectile(combat, 'mob', boss.x, boss.y, angle, salve.vitesse, degats);
      }
    }
  }

  for (const mob of combat.mobs) {
    if (mob.vie <= 0) continue;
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
      if (mob.vie <= 0 || vague?.cibles.has(mob) || !touche(tir, mob.x, mob.y, tailleMob)) continue;

      mob.vie -= tir.degats;
      if (!vague) return false;
      vague.cibles.add(mob);
    }

    return true;
  });

  combat.mobs = combat.mobs.filter((mob) => {
    if (mob.vie > 0) return true;

    if (mob.armeAuMort) {
      const margeX = largeurRamassage / 2;
      const margeY = hauteurRamassage / 2 + 18;
      combat.ramassage = {
        arme: mob.armeAuMort,
        x: Math.max(margeX, Math.min(combat.largeur - margeX, mob.x)),
        y: Math.max(margeY, Math.min(combat.hauteur - hauteurRamassage / 2, mob.y)),
      };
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
  contexte: CanvasRenderingContext2D, arme: ArmeAuSol, image: HTMLImageElement | undefined,
  x: number, y: number, largeurMax: number, hauteurMax: number,
) {
  if (!image?.complete || !image.naturalWidth) return;

  const sprite = spritesArmes[arme];
  const ratio = Math.min(largeurMax / sprite.largeur, hauteurMax / sprite.hauteur);

  contexte.save();
  contexte.translate(x - (sprite.x + sprite.largeur / 2) * ratio, y - (sprite.y + sprite.hauteur / 2) * ratio);
  contexte.scale(ratio, ratio);
  if (arme === 'pompe') {
    // Contour dans les coordonnées du JPEG, avec l’ouverture du pontet.
    contourPompe ??= new Path2D(
      'M73 362 Q80 353 106 352 L306 335 Q317 333 330 341 Q362 357 393 331 ' +
      'L459 295 Q495 269 540 263 L735 263 L736 274 L1257 276 ' +
      'Q1269 270 1277 250 Q1286 241 1299 241 Q1309 241 1315 259 L1320 276 ' +
      'L1328 278 Q1334 283 1334 296 L1334 315 Q1334 323 1329 325 L1193 325 ' +
      'L1197 331 L1210 335 Q1218 339 1217 357 L1213 370 Q1209 377 1195 377 ' +
      'L1104 391 Q1099 395 1084 396 L880 394 Q865 393 866 377 L737 377 L736 382 ' +
      'L586 381 Q575 387 568 405 Q562 418 553 422 L508 423 Q491 423 486 408 L482 382 ' +
      'Q475 375 462 377 Q445 383 426 397 Q408 407 399 437 L389 459 ' +
      'Q372 464 347 456 L318 451 Q298 449 277 456 L106 530 Q84 537 75 535 ' +
      'Q70 530 72 508 Z ' +
      'M520 383 Q538 374 558 383 Q566 390 559 406 Q553 417 542 417 L514 416 ' +
      'Q508 410 509 400 Q510 390 520 383 Z',
    );
    contexte.clip(contourPompe, 'evenodd');
  }

  contexte.drawImage(image, sprite.x, sprite.y, sprite.largeur, sprite.hauteur,
    sprite.x, sprite.y, sprite.largeur, sprite.hauteur);
  contexte.restore();
}

export function dessinerCombat(contexte: CanvasRenderingContext2D, combat: Combat, images: ImagesArmes) {
  if (combat.boss) dessinerBoss(contexte, combat.boss, combat.temps);

  if (combat.ramassage) {
    const { arme, x, y } = combat.ramassage;
    const bordHaut = y - hauteurRamassage / 2;
    const couleursRamassage = { pompe: '#b88463', laser: '#5c9cae', epee: '#83d7ba' };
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
    contexte.globalAlpha = (coup.expireA - combat.temps) / 0.14;
    contexte.strokeStyle = '#d4fff2';
    contexte.lineWidth = 5;
    contexte.beginPath();
    contexte.arc(coup.x, coup.y, porteeEpee, coup.direction - angleEpee, coup.direction + angleEpee);
    contexte.stroke();
    contexte.restore();
  }

  for (const tir of combat.projectiles) {
    if (tir.vague) {
      contexte.save();
      contexte.strokeStyle = tir.couleur;
      contexte.lineWidth = 6;
      contexte.beginPath();
      contexte.arc(tir.x, tir.y, rayonVague, tir.vague.direction - 1.2, tir.vague.direction + 1.2);
      contexte.stroke();
      contexte.restore();
    } else {
      contexte.fillStyle = tir.couleur;
      contexte.fillRect(tir.x - rayonTir, tir.y - rayonTir, rayonTir * 2, rayonTir * 2);
    }
  }
}
