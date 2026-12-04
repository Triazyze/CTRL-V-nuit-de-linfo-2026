import './jeu.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import VirtualJoystick, { type JoystickDirection } from '../VirtualJoystick';
import {
  appliquerRenfortBoss, avancerCombat, armesAuSol, creerCombat, debloquerNoyau, dessinerCombat, dessinerSpriteArme, echangerArme, lancerVagueEpee,
  nomArme, preparerSalleCombat, ramassageProche, salleTerminee, spritesArmes, tirerJoueur, vieMax,
  type Arme, type ImagesArmes, type RenfortBoss,
} from './combat';
import { chargerSpritesEnnemis } from './sprites-ennemis';
import { typesBoss, type Boss, type TypeBoss } from './boss';
import {
  ajusterPointsChrono, enregistrerScoreChrono, formaterChrono, lireClassementChrono,
  pointsParSalle, pointsPerdusParPV, sallesChronoMax,
  type ModeJeu, type ScoreChrono,
} from './chrono';

const largeur = 640;
const hauteur = 360;
const tailleJoueur = 24;
const vitesseNormale = 220;
const decorsCombat = ['/arene-labo-2026.png', '/arene-bunker-2031.png', '/arene-astrale.png'];
const reponseMouvement = 45;
const dureeEffet = 6000;
const ouverture = 112;
const epaisseur = 24;
const limiteDroite = largeur - tailleJoueur;
const limiteBasse = hauteur - tailleJoueur;
const centreX = limiteDroite / 2;
const centreY = limiteBasse / 2;

const murs = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const;
const couleursPortes = ['#ed7398', '#63b4ff', '#fcaf61', '#b69cff'];
const commandes = new Set<string>([...murs, 'z', 'q', 's', 'd']);
const formatVie = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });
const renfortsBoss: { type: RenfortBoss; nom: string; valeur: string }[] = [
  { type: 'degats', nom: 'Dégâts', valeur: '+10 %' },
  { type: 'cadence', nom: 'Cadence de tir', valeur: '+30 %' },
  { type: 'vie', nom: 'Vie maximale', valeur: '+3 PV' },
];

type Effet = {
  nom: string;
  bonus: boolean;
  mouvement?: number;
  degats?: number;
  cadence?: number;
};

const bonus: Effet[] = [
  { nom: 'Déplacement +30 %', bonus: true, mouvement: 1.3 },
  { nom: 'Dégâts ×2', bonus: true, degats: 2 },
  { nom: 'Cadence +60 %', bonus: true, cadence: 1.6 },
];

const malus: Effet[] = [
  { nom: 'Ralentissement', bonus: false, mouvement: 0.55 },
  { nom: 'Touches inversées', bonus: false, mouvement: -1 },
];

type Porte = {
  mur: (typeof murs)[number];
  x: number;
  y: number;
  largeur: number;
  hauteur: number;
  couleur: string;
};

const mursOpposes = {
  ArrowUp: 'ArrowDown',
  ArrowDown: 'ArrowUp',
  ArrowLeft: 'ArrowRight',
  ArrowRight: 'ArrowLeft',
} as const satisfies Record<Porte['mur'], Porte['mur']>;

function tirerIndice(nombre: number) {
  return Math.floor(Math.random() * nombre);
}

function planifierBoss(tranche: number): { salle: number; type: TypeBoss } {
  const derniereSalle = (tranche + 1) * 10;
  const salle = derniereSalle - tirerIndice(tranche === 0 ? 3 : 4);

  if (tranche === 0) return { salle, type: 'gardien' };
  if (tranche === 1) return { salle, type: 'brute' };
  if (tranche === 2) return { salle, type: 'commandant' };
  const types: TypeBoss[] = ['gardien', 'brute', 'commandant'];
  return { salle, type: types[tirerIndice(types.length)] };
}

function creerPorte(mur: Porte['mur'], couleur: string): Porte {
  if (mur === 'ArrowUp' || mur === 'ArrowDown') {
    const y = mur === 'ArrowUp' ? 0 : hauteur - epaisseur;
    return { mur, x: (largeur - ouverture) / 2, y, largeur: ouverture, hauteur: epaisseur, couleur };
  }

  const x = mur === 'ArrowLeft' ? 0 : largeur - epaisseur;
  return { mur, x, y: (hauteur - ouverture) / 2, largeur: epaisseur, hauteur: ouverture, couleur };
}

function genererPortes(murEntree?: Porte['mur']): Porte[] {
  const murFace = murEntree ? mursOpposes[murEntree] : undefined;
  const mursDisponibles = murs.filter((mur) => mur !== murEntree && mur !== murFace);
  const couleursDisponibles = [...couleursPortes];
  const nombre = 1 + tirerIndice(2);
  const portes: Porte[] = [];

  if (murFace) {
    const [couleur] = couleursDisponibles.splice(tirerIndice(couleursDisponibles.length), 1);
    portes.push(creerPorte(murFace, couleur));
  }

  while (portes.length < nombre) {
    const [mur] = mursDisponibles.splice(tirerIndice(mursDisponibles.length), 1);
    const [couleur] = couleursDisponibles.splice(tirerIndice(couleursDisponibles.length), 1);
    portes.push(creerPorte(mur, couleur));
  }

  return portes;
}

function positionEntree(mur: Porte['mur']) {
  const recul = epaisseur + 4;
  switch (mur) {
    case 'ArrowUp':
      return { x: centreX, y: recul };
    case 'ArrowDown':
      return { x: centreX, y: limiteBasse - recul };
    case 'ArrowLeft':
      return { x: recul, y: centreY };
    case 'ArrowRight':
      return { x: limiteDroite - recul, y: centreY };
  }
}

function franchitPorte(porte: Porte, x: number, y: number) {
  const aligneEnX = x < porte.x + porte.largeur && x + tailleJoueur > porte.x;
  const aligneEnY = y < porte.y + porte.hauteur && y + tailleJoueur > porte.y;

  switch (porte.mur) {
    case 'ArrowUp':
      return y < 0 && aligneEnX;
    case 'ArrowDown':
      return y > limiteBasse && aligneEnX;
    case 'ArrowLeft':
      return x < 0 && aligneEnY;
    case 'ArrowRight':
      return x > limiteDroite && aligneEnY;
  }
}

function dessinerPorte(contexte: CanvasRenderingContext2D, porte: Porte, progression: number) {
  const longueur = Math.max(porte.largeur, porte.hauteur);
  const demiLongueur = longueur / 2;
  const panneau = (demiLongueur - 7) * (1 - progression);

  contexte.save();
  contexte.translate(porte.x + porte.largeur / 2, porte.y + porte.hauteur / 2);
  if (porte.largeur < porte.hauteur) contexte.rotate(Math.PI / 2);

  contexte.fillStyle = '#091621';
  contexte.fillRect(-demiLongueur, -12, longueur, 24);

  if (panneau > 1) {
    contexte.fillStyle = '#64788b';
    contexte.fillRect(-demiLongueur + 7, -9, panneau, 18);
    contexte.fillRect(demiLongueur - 7 - panneau, -9, panneau, 18);

    if (panneau > 10) {
      contexte.fillStyle = '#dceafa';
      contexte.fillRect(-demiLongueur + 3 + panneau, -3, 3, 6);
      contexte.fillRect(demiLongueur - 6 - panneau, -3, 3, 6);
    }
  }

  contexte.fillStyle = porte.couleur;
  contexte.fillRect(-demiLongueur, -12, 7, 24);
  contexte.fillRect(demiLongueur - 7, -12, 7, 24);
  contexte.fillStyle = progression === 1 ? '#70f1ce' : '#ff956f';
  contexte.fillRect(-demiLongueur + 7, 9, longueur - 14, 3);
  contexte.restore();
}

function ClassementChrono({ scores }: { scores: ScoreChrono[] }) {
  return (
    <div className="classement-chrono">
      <h3>Meilleurs scores locaux</h3>
      {scores.length ? (
        <ol>
          {scores.map(({ salles, tempsMs, points }, index) => (
            <li key={index}>
              <span>{points} pts</span>
              <span>{salles}/{sallesChronoMax} salles</span>
              <span>{formaterChrono(tempsMs, true)}</span>
            </li>
          ))}
        </ol>
      ) : <p>Aucun résultat enregistré.</p>}
    </div>
  );
}

export default function MiniJeu() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vignetteRef = useRef<HTMLCanvasElement>(null);
  const movementRef = useRef<JoystickDirection>({ x: 0, y: 0 });
  const aimRef = useRef<JoystickDirection>({ x: 0, y: 0 });
  const portraitRef = useRef(false);
  const exchangeRef = useRef<(() => void) | null>(null);
  const [portraitMobile, setPortraitMobile] = useState(false);
  const choisirRenfortRef = useRef<((renfort: RenfortBoss) => void) | null>(null);
  const premierRenfortRef = useRef<HTMLButtonElement>(null);
  const [partie, setPartie] = useState(0);
  const [mode, setMode] = useState<ModeJeu | null>(null);
  const [chrono, setChrono] = useState<ScoreChrono>({ salles: 0, tempsMs: 0, points: 0 });
  const [resultatChrono, setResultatChrono] = useState<ScoreChrono | null>(null);
  const [classementChrono, setClassementChrono] = useState(lireClassementChrono);
  const classementCourantRef = useRef(classementChrono);
  const [decor, setDecor] = useState(0);
  const [vie, setVie] = useState(vieMax);
  const [vieMaxJoueur, setVieMaxJoueur] = useState(vieMax);
  const [choixRenfort, setChoixRenfort] = useState(false);
  const [portesOuvertes, setPortesOuvertes] = useState(false);
  const [arme, setArme] = useState<Arme>('standard');
  const [armeProche, setArmeProche] = useState<Arme | null>(null);
  const [annonceNoyau, setAnnonceNoyau] = useState(false);
  const [secondesVague, setSecondesVague] = useState(0);
  const [bossAffiche, setBossAffiche] = useState<Pick<Boss, 'type' | 'vie' | 'phase'> | null>(null);
  const [effetAffiche, setEffetAffiche] = useState<{ effet: Effet; secondes: number; numero: number } | null>(null);
  const [subitDegats, setSubitDegats] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
    const update = () => {
      portraitRef.current = media.matches;
      setPortraitMobile(media.matches);
      if (media.matches) {
        movementRef.current = { x: 0, y: 0 };
        aimRef.current = { x: 0, y: 0 };
      }
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (choixRenfort) premierRenfortRef.current?.focus();
  }, [choixRenfort]);

  useEffect(() => {
    const prochainDecor = new Image();
    prochainDecor.src = decorsCombat[(decor + 1) % decorsCombat.length];
  }, [decor]);

  useEffect(() => {
    if (!mode) return;

    const canvas = canvasRef.current;
    const contexte = canvas?.getContext('2d');
    if (!canvas || !contexte) return;

    const combat = creerCombat(largeur, hauteur);
    const spritesEnnemis = chargerSpritesEnnemis();
    const spriteJoueur = new Image();
    spriteJoueur.src = '/joueur-memoire-rouge.png';
    const images: ImagesArmes = {};
    const vignette = vignetteRef.current?.getContext('2d');

    const actualiserVignette = () => {
      if (!vignette) return;

      const { width, height } = vignette.canvas;
      vignette.clearRect(0, 0, width, height);
      vignette.imageSmoothingQuality = 'high';
      const arme = combat.arme;
      dessinerSpriteArme(vignette, arme, images[arme], width / 2, height / 2, width - 8, height - 6);
    };

    for (const arme of ['standard', ...armesAuSol] as const) {
      const image = new Image();
      image.addEventListener('load', actualiserVignette);
      images[arme] = image;
      image.src = spritesArmes[arme].url;
    }

    const touches = new Set<string>();
    let x = centreX;
    let y = centreY;
    let vitesseX = 0;
    let vitesseY = 0;
    let derniereImage = performance.now();
    let image = 0;
    let salle = 1;
    let premiereVictoireBoss: number | undefined;
    let trancheBoss = 0;
    let prochainBoss = planifierBoss(trancheBoss);
    let portes = genererPortes();
    let ouverturePortes = 0;
    let effetActif: Effet | undefined;
    let numeroEffet = 0;
    let finEffet = 0;
    let minuterie: number | undefined;
    let finSignalDegats: number | undefined;
    let visee: { id: number; x: number; y: number } | undefined;
    let dernierTempsVague = 0;
    let derniereArmeProche: Arme | null = null;
    let pauseRenfort: number | undefined;
    let tempsChrono = 0;
    let sallesChrono = 0;
    let sallesChronoAffichees = 0;
    let pointsChrono = 0;
    let pointsChronoAffiches = 0;
    let secondeChronoAffichee = 0;
    let partieChronoTerminee = false;

    function activerEffet(effet: Effet) {
      window.clearInterval(minuterie);
      effetActif = effet;
      numeroEffet += 1;
      const numero = numeroEffet;
      finEffet = Date.now() + dureeEffet;

      function afficherTempsRestant() {
        const secondes = Math.ceil((finEffet - (pauseRenfort ?? Date.now())) / 1000);

        if (secondes <= 0) {
          window.clearInterval(minuterie);
          setEffetAffiche(null);
          return;
        }

        setEffetAffiche((affichage) =>
          affichage?.numero === numero && affichage.secondes === secondes
            ? affichage
            : { effet, secondes, numero },
        );
      }

      afficherTempsRestant();
      minuterie = window.setInterval(afficherTempsRestant, 250);
    }

    function donnerBonus() {
      activerEffet(bonus[tirerIndice(bonus.length)]);
    }

    function donnerMalus() {
      activerEffet(malus[tirerIndice(malus.length)]);
    }

    function afficherBoss() {
      const boss = combat.boss;
      setBossAffiche(boss ? { type: boss.type, vie: boss.vie, phase: boss.phase } : null);
    }

    const dessiner = () => {
      contexte.clearRect(0, 0, largeur, hauteur);

      for (const porte of portes) {
        dessinerPorte(contexte, porte, ouverturePortes);
      }

      contexte.fillStyle = '#edf7fc';
      contexte.font = '16px sans-serif';
      contexte.strokeStyle = '#10172c';
      contexte.lineJoin = 'round';
      contexte.lineWidth = 3;
      contexte.strokeText(`Salle ${salle}`, 16, 28);
      contexte.fillText(`Salle ${salle}`, 16, 28);

      dessinerCombat(contexte, combat, images, spritesEnnemis);
      const joueurX = x + tailleJoueur / 2;
      const joueurY = y + tailleJoueur / 2;
      contexte.beginPath();
      contexte.ellipse(joueurX, joueurY + 9, 12, 5, 0, 0, Math.PI * 2);
      contexte.strokeStyle = combat.temps < combat.invulnerableJusqua ? '#ffb8a8' : '#6edac6';
      contexte.lineWidth = 1.5;
      contexte.stroke();

      if (spriteJoueur.complete && spriteJoueur.naturalWidth) {
        const hautSprite = Math.max(0, Math.min(hauteur - 36, joueurY - 18));
        contexte.drawImage(spriteJoueur, 308, 49, 638, 1178, joueurX - 10, hautSprite, 20, 36);
      }
    };

    const redimensionnerCanvas = () => {
      const cadre = canvas.getBoundingClientRect();
      if (!cadre.width || !cadre.height) return;

      const densite = window.devicePixelRatio || 1;
      const largeurPixels = Math.max(1, Math.round(cadre.width * densite));
      const hauteurPixels = Math.max(1, Math.round(cadre.height * densite));

      if (canvas.width !== largeurPixels) canvas.width = largeurPixels;
      if (canvas.height !== hauteurPixels) canvas.height = hauteurPixels;

      // Les objets gardent leurs coordonnées de jeu sur 640 × 360.
      contexte.setTransform(largeurPixels / largeur, 0, 0, hauteurPixels / hauteur, 0, 0);
      contexte.imageSmoothingQuality = 'high';
      dessiner();
    };

    redimensionnerCanvas();

    const observateur = new ResizeObserver(redimensionnerCanvas);
    observateur.observe(canvas);

    function afficherArmeProche() {
      const ramassage = ramassageProche(combat, x + tailleJoueur / 2, y + tailleJoueur / 2, tailleJoueur);
      const arme = ramassage && ramassage.arme !== combat.arme ? ramassage.arme : null;
      if (arme !== derniereArmeProche) {
        derniereArmeProche = arme;
        setArmeProche(arme);
      }
    }

    function echangerArmeProche() {
      if (!combat.vie || pauseRenfort !== undefined || partieChronoTerminee) return;
      if (echangerArme(combat, x + tailleJoueur / 2, y + tailleJoueur / 2, tailleJoueur)) {
        setArme(combat.arme);
        actualiserVignette();
        afficherArmeProche();
      }
    }
    exchangeRef.current = echangerArmeProche;

    function appuyer(event: KeyboardEvent) {
      const touche = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (!combat.vie || pauseRenfort !== undefined || partieChronoTerminee) return;

      if (touche === 'f' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        if (!event.repeat) echangerArmeProche();
        return;
      }

      if (!commandes.has(touche)) return;
      event.preventDefault();
      touches.add(touche);
    }

    function relacher(event: KeyboardEvent) {
      const touche = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      touches.delete(touche);
    }

    function arreter() {
      touches.clear();
      visee = undefined;
      movementRef.current = { x: 0, y: 0 };
      aimRef.current = { x: 0, y: 0 };
      vitesseX = 0;
      vitesseY = 0;
    }

    function positionPointeur(event: MouseEvent) {
      const cadre = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
      return {
        x: ((event.clientX - cadre.left) / cadre.width) * largeur,
        y: ((event.clientY - cadre.top) / cadre.height) * hauteur,
      };
    }

    function mettreAJourVisee(event: PointerEvent) {
      if (visee?.id !== event.pointerId) return;

      const cible = positionPointeur(event);
      visee.x = cible.x;
      visee.y = cible.y;
    }

    function vagueEpee(event: MouseEvent) {
      if (event.button !== 2 || combat.arme !== 'epee' || pauseRenfort !== undefined || partieChronoTerminee) return;

      const cible = positionPointeur(event);
      const degats = Date.now() < finEffet ? effetActif?.degats : undefined;
      lancerVagueEpee(combat, x + tailleJoueur / 2, y + tailleJoueur / 2, cible.x, cible.y, degats);
    }

    function tirer() {
      const direction = aimRef.current;
      const cible = visee ?? (Math.hypot(direction.x, direction.y) > 0.18
        ? { x: x + tailleJoueur / 2 + direction.x * 200, y: y + tailleJoueur / 2 + direction.y * 200 }
        : undefined);
      if (!cible) return;

      const effet = Date.now() < finEffet ? effetActif : undefined;
      tirerJoueur(
        combat,
        x + tailleJoueur / 2,
        y + tailleJoueur / 2,
        cible.x,
        cible.y,
        effet?.degats,
        effet?.cadence,
      );
    }

    function commencerTir(event: PointerEvent) {
      if (event.button !== 0 || !combat.vie || visee || pauseRenfort !== undefined || partieChronoTerminee) return;

      (event.currentTarget as HTMLCanvasElement).setPointerCapture(event.pointerId);
      visee = { id: event.pointerId, x: 0, y: 0 };
      mettreAJourVisee(event);
      tirer();
    }

    function arreterTir(event: PointerEvent) {
      if (visee?.id === event.pointerId) visee = undefined;
    }

    function avancer(maintenant: number) {
      if (portraitRef.current) {
        derniereImage = maintenant;
        image = window.requestAnimationFrame(avancer);
        return;
      }
      const intervalleMs = Math.max(0, maintenant - derniereImage);
      const secondes = Math.min(intervalleMs / 1000, 0.05);
      derniereImage = maintenant;
      if (mode === 'chrono') tempsChrono += intervalleMs;
      const dx = Number(touches.has('ArrowRight') || touches.has('d'))
        - Number(touches.has('ArrowLeft') || touches.has('q')) + movementRef.current.x;
      const dy = Number(touches.has('ArrowDown') || touches.has('s'))
        - Number(touches.has('ArrowUp') || touches.has('z')) + movementRef.current.y;
      const longueur = Math.hypot(dx, dy) || 1;
      const facteur = Date.now() < finEffet ? (effetActif?.mouvement ?? 1) : 1;
      const vitesseVisee = vitesseNormale * facteur;
      const transition = 1 - Math.exp(-reponseMouvement * secondes);

      vitesseX += ((dx / longueur) * vitesseVisee - vitesseX) * transition;
      vitesseY += ((dy / longueur) * vitesseVisee - vitesseY) * transition;

      if (Math.hypot(vitesseX, vitesseY) < 0.5) {
        vitesseX = 0;
        vitesseY = 0;
      }

      x += vitesseX * secondes;
      y += vitesseY * secondes;

      const porteFranchie = ouverturePortes === 1 ? portes.find((porte) => franchitPorte(porte, x, y)) : undefined;
      if (porteFranchie) {
        if (salle === 20 && combat.noyauDebloque) setAnnonceNoyau(false);
        salle += 1;
        const arrivee = positionEntree(porteFranchie.mur);
        portes = genererPortes(porteFranchie.mur);
        ouverturePortes = 0;
        setPortesOuvertes(false);
        const typeBoss = salle === prochainBoss.salle ? prochainBoss.type : undefined;
        preparerSalleCombat(combat, typeBoss, salle - (premiereVictoireBoss ?? salle), {
          x: arrivee.x + tailleJoueur / 2,
          y: arrivee.y + tailleJoueur / 2,
        });

        if (typeBoss) {
          trancheBoss += 1;
          prochainBoss = planifierBoss(trancheBoss);
          afficherBoss();
        }
        x = arrivee.x;
        y = arrivee.y;
        vitesseX = 0;
        vitesseY = 0;

        if (tirerIndice(bonus.length + malus.length) < bonus.length) {
          donnerBonus();
        } else {
          donnerMalus();
        }
      }

      if (x < 0 || x > limiteDroite) vitesseX = 0;
      if (y < 0 || y > limiteBasse) vitesseY = 0;
      x = Math.max(0, Math.min(limiteDroite, x));
      y = Math.max(0, Math.min(limiteBasse, y));

      tirer();
      const vieAvant = combat.vie;
      const degatsRecusAvant = combat.degatsRecus;
      const protectionAvant = combat.invulnerableJusqua;
      const vieBossAvant = combat.boss?.vie;
      const phaseBossAvant = combat.boss?.phase;
      avancerCombat(combat, x + tailleJoueur / 2, y + tailleJoueur / 2, tailleJoueur, secondes);

      const salleNettoyee = salleTerminee(combat);
      if (salleNettoyee && debloquerNoyau(combat, mode, salle)) setAnnonceNoyau(true);
      if (mode === 'chrono') {
        const gagneSalle = salleNettoyee && combat.vie > 0 && salle > sallesChrono;
        if (gagneSalle) sallesChrono = salle;
        pointsChrono = ajusterPointsChrono(pointsChrono, gagneSalle, combat.degatsRecus - degatsRecusAvant);
      }
      const victoireChrono = mode === 'chrono' && sallesChrono === sallesChronoMax && combat.vie > 0;
      const chronoTermine = mode === 'chrono' && (victoireChrono || combat.vie === 0);

      afficherArmeProche();
      if (combat.boss?.vie !== vieBossAvant || combat.boss?.phase !== phaseBossAvant) afficherBoss();
      if (vieBossAvant !== undefined && !combat.boss && combat.vie > 0) {
        premiereVictoireBoss ??= salle;
        setDecor((courant) => (courant + 1) % decorsCombat.length);
        if (!chronoTermine) {
          pauseRenfort = Date.now();
          arreter();
          setChoixRenfort(true);
        }
      }

      if (mode === 'chrono' && !chronoTermine) {
        const seconde = Math.floor(tempsChrono / 1000);
        if (
          seconde !== secondeChronoAffichee || sallesChrono !== sallesChronoAffichees ||
          pointsChrono !== pointsChronoAffiches
        ) {
          secondeChronoAffichee = seconde;
          sallesChronoAffichees = sallesChrono;
          pointsChronoAffiches = pointsChrono;
          setChrono({ salles: sallesChrono, tempsMs: tempsChrono, points: pointsChrono });
        }
      }

      const tempsVague = combat.arme === 'epee' ? Math.max(0, Math.ceil(combat.prochaineVague - combat.temps)) : 0;
      if (tempsVague !== dernierTempsVague) {
        dernierTempsVague = tempsVague;
        setSecondesVague(tempsVague);
      }

      if (salleNettoyee && ouverturePortes < 1) {
        ouverturePortes = victoireChrono ? 1 : Math.min(1, ouverturePortes + secondes * 4);
        if (ouverturePortes === 1) setPortesOuvertes(true);
      }

      if (combat.vie !== vieAvant) setVie(combat.vie);
      if (combat.invulnerableJusqua !== protectionAvant) {
        setSubitDegats(true);
        window.clearTimeout(finSignalDegats);
        finSignalDegats = window.setTimeout(() => setSubitDegats(false), 230);
      }

      dessiner();
      if (chronoTermine) {
        partieChronoTerminee = true;
        const resultat = { salles: sallesChrono, tempsMs: Math.round(tempsChrono), points: pointsChrono };
        arreter();
        window.clearInterval(minuterie);
        setEffetAffiche(null);
        setChrono(resultat);
        setResultatChrono(resultat);
        const classement = enregistrerScoreChrono(resultat, classementCourantRef.current);
        classementCourantRef.current = classement;
        setClassementChrono(classement);
      } else if (combat.vie > 0) {
        if (pauseRenfort === undefined) image = window.requestAnimationFrame(avancer);
      } else {
        window.clearInterval(minuterie);
        setEffetAffiche(null);
      }
    }

    choisirRenfortRef.current = (renfort) => {
      if (pauseRenfort === undefined) return;

      appliquerRenfortBoss(combat, renfort);
      if (finEffet > pauseRenfort) finEffet += Date.now() - pauseRenfort;
      pauseRenfort = undefined;
      setVie(combat.vie);
      setVieMaxJoueur(combat.vieMax);
      setChoixRenfort(false);
      derniereImage = performance.now();
      image = window.requestAnimationFrame(avancer);
    };

    canvas.addEventListener('pointerdown', commencerTir);
    canvas.addEventListener('mousedown', vagueEpee);
    canvas.addEventListener('pointermove', mettreAJourVisee);
    canvas.addEventListener('lostpointercapture', arreterTir);
    window.addEventListener('keydown', appuyer);
    window.addEventListener('keyup', relacher);
    window.addEventListener('blur', arreter);
    window.addEventListener('resize', redimensionnerCanvas);
    image = window.requestAnimationFrame(avancer);

    return () => {
      choisirRenfortRef.current = null;
      exchangeRef.current = null;
      window.cancelAnimationFrame(image);
      canvas.removeEventListener('pointerdown', commencerTir);
      canvas.removeEventListener('mousedown', vagueEpee);
      canvas.removeEventListener('pointermove', mettreAJourVisee);
      canvas.removeEventListener('lostpointercapture', arreterTir);
      window.clearTimeout(finSignalDegats);
      window.removeEventListener('keydown', appuyer);
      window.removeEventListener('keyup', relacher);
      window.removeEventListener('blur', arreter);
      window.removeEventListener('resize', redimensionnerCanvas);
      observateur.disconnect();
      for (const image of Object.values(images)) image.removeEventListener('load', actualiserVignette);
      window.clearInterval(minuterie);
    };
  }, [mode, partie]);

  function lancerPartie(nouveauMode: ModeJeu | null) {
    setMode(nouveauMode);
    setChrono({ salles: 0, tempsMs: 0, points: 0 });
    setResultatChrono(null);
    setEffetAffiche(null);
    setVie(vieMax);
    setVieMaxJoueur(vieMax);
    setChoixRenfort(false);
    setDecor(0);
    setSubitDegats(false);
    setPortesOuvertes(false);
    setArme('standard');
    setArmeProche(null);
    setAnnonceNoyau(false);
    setSecondesVague(0);
    setBossAffiche(null);
    setPartie((numero) => numero + 1);
  }

  const profilBoss = bossAffiche ? typesBoss[bossAffiche.type] : undefined;

  return (
    <section className="mini-jeu" aria-label="Mémoire 2046">
      <div className="arene-jeu">
        <div
          className="cadre-jeu"
          data-bonus={effetAffiche?.effet.bonus ?? false}
          data-degats={subitDegats}
        >
          {mode && <header className="entete-jeu">
            <div className="infos-jeu">
              {mode === 'chrono' && (
                <span className="chrono-jeu" role="timer">
                  {formaterChrono(chrono.tempsMs)} · {chrono.points} pts
                </span>
              )}
              <span className="vie-jeu">Vie {formatVie.format(vie)}/{vieMaxJoueur}</span>
              <span className="arme-jeu" role="status">
                <canvas ref={vignetteRef} width={128} height={70} aria-hidden="true" />
                {nomArme(arme)}
              </span>
              {annonceNoyau && arme !== 'noyau' && (
                <span className="vague-jeu" role="status">Noyau Zéro débloqué</span>
              )}
              {arme === 'epee' && (
                <span className="vague-jeu" role="timer">
                  {secondesVague ? `Vague · ${secondesVague} s` : 'Vague prête · Clic droit'}
                </span>
              )}
              <span className="portes-jeu" data-ouvertes={portesOuvertes} role="status">
                {portesOuvertes ? 'Portes ouvertes' : 'Portes verrouillées'}
              </span>
              <div className="effet-jeu">
                <span role="status">
                  {effetAffiche
                    ? `${effetAffiche.effet.bonus ? 'Bonus' : 'Malus'} · ${effetAffiche.effet.nom}`
                    : 'Aucun effet actif'}
                </span>
                {effetAffiche && <span role="timer"> · {effetAffiche.secondes} s</span>}
              </div>
              <button type="button" className="retour-modes" onClick={() => lancerPartie(null)}>Modes</button>
            </div>
          </header>}
          <div className="surface-jeu">
            <img className="decor-jeu" src={decorsCombat[decor]} alt="" draggable={false} />
            <canvas
              ref={canvasRef}
              width={largeur}
              height={hauteur}
              className="salle-jeu"
              aria-label="Arène de Mémoire 2046"
              onContextMenu={(event) => {
                if (arme === 'epee') event.preventDefault();
              }}
            />
            {mode && vie > 0 && !choixRenfort && !resultatChrono && (
              <div className="laser-mobile-controls" aria-label="Commandes tactiles du jeu laser">
                <VirtualJoystick compact label="Déplacer" onChange={(direction) => { movementRef.current = direction; }} />
                <VirtualJoystick compact label="Viser et tirer" onChange={(direction) => { aimRef.current = direction; }} />
              </div>
            )}
            {armeProche && vie > 0 && (
              <>
                <div className="echange-jeu"><kbd>F</kbd> Échanger contre {nomArme(armeProche)}</div>
                <button type="button" className="echange-jeu-mobile" onClick={() => exchangeRef.current?.()}>
                  Échanger : {nomArme(armeProche)}
                </button>
              </>
            )}
            {effetAffiche && (
              <div
                key={effetAffiche.numero}
                className="annonce-effet"
                data-bonus={effetAffiche.effet.bonus}
                aria-hidden="true"
              >
                <strong>{effetAffiche.effet.bonus ? 'Bonus' : 'Malus'}</strong>
                <span>{effetAffiche.effet.nom}</span>
              </div>
            )}
            {bossAffiche && profilBoss && vie > 0 && (
              <div className="boss-jeu">
                <div>
                  <strong>{profilBoss.nom}</strong>
                  <span>Phase {bossAffiche.phase}/{profilBoss.phases.length} · {profilBoss.phases[bossAffiche.phase - 1]}</span>
                </div>
                <progress max={profilBoss.vieMax} value={bossAffiche.vie} aria-label="Vie du boss" />
              </div>
            )}
            {choixRenfort && (
              <div className="renfort-jeu" role="region" aria-labelledby="titre-renfort">
                <div className="renfort-jeu__panneau">
                  <h2 id="titre-renfort">Choisis un renfort</h2>
                  <div className="renfort-jeu__options">
                    {renfortsBoss.map(({ type, nom, valeur }, index) => (
                      <button
                        key={type}
                        ref={index === 0 ? premierRenfortRef : undefined}
                        type="button"
                        onClick={() => choisirRenfortRef.current?.(type)}
                      >
                        <strong>{valeur}</strong>
                        <span>{nom}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {mode === null && (
              <div className="menu-jeu">
                <div className="menu-jeu__panneau">
                  <h2>Choisis un mode</h2>
                  <div className="menu-jeu__options">
                    <button type="button" onClick={() => lancerPartie('infini')}>
                      <strong>Infini</strong>
                      <span className="menu-jeu__indice">
                        « Les archives s’ouvrent à ceux qui les traversent sans une égratignure. Vingt salles en gardent le secret. »
                      </span>
                    </button>
                    <button type="button" onClick={() => lancerPartie('chrono')}>
                      <strong>Chrono · {sallesChronoMax} salles</strong>
                      <span>{pointsParSalle} points par salle · −{pointsPerdusParPV} par PV perdu. À égalité, le meilleur temps l’emporte.</span>
                    </button>
                  </div>
                  <ClassementChrono scores={classementChrono} />
                </div>
              </div>
            )}
            {resultatChrono && (
              <div className="menu-jeu">
                <div className="menu-jeu__panneau">
                  <h2>{resultatChrono.salles === sallesChronoMax ? 'Défi réussi' : 'Partie terminée'}</h2>
                  <p>{resultatChrono.salles}/{sallesChronoMax} salles · {resultatChrono.points} pts · {formaterChrono(resultatChrono.tempsMs, true)}</p>
                  <ClassementChrono scores={classementChrono} />
                  <div className="menu-jeu__actions">
                    <button type="button" onClick={() => lancerPartie('chrono')}>Rejouer</button>
                    <button type="button" onClick={() => lancerPartie(null)}>Choisir un mode</button>
                  </div>
                </div>
              </div>
            )}
            {mode === 'infini' && vie === 0 && (
              <div className="fin-jeu">
                <p>Partie terminée</p>
                <div className="menu-jeu__actions">
                  <button type="button" onClick={() => lancerPartie('infini')}>Rejouer</button>
                  <button type="button" onClick={() => lancerPartie(null)}>Choisir un mode</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="commandes-jeu">
        ZQSD ou flèches pour bouger · {arme === 'epee' ? 'Clic gauche pour frapper et parer les tirs lourds · Clic droit pour la vague' : 'Maintiens le clic pour tirer'}
        {' · F près d’une arme pour l’échanger'}
      </p>
      {portraitMobile && (
        <div className="orientation-jeu" role="status">
          <span aria-hidden="true" className="text-5xl">↻</span>
          <strong>Tourne ton téléphone à l’horizontale</strong>
          <p>Le jeu laser se joue en mode paysage.</p>
          <Link to="/">Retour au musée</Link>
        </div>
      )}
    </section>
  );
}
