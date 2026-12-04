import './jeu.css';
import { useEffect, useRef, useState } from 'react';
import {
  appliquerRenfortBoss, avancerCombat, armesAuSol, creerCombat, dessinerCombat, dessinerSpriteArme, echangerArme, lancerVagueEpee,
  nomArme, preparerSalleCombat, ramassageProche, salleTerminee, spritesArmes, tirerJoueur, vieMax,
  type Arme, type ImagesArmes, type RenfortBoss,
} from './combat';
import { chargerSpritesEnnemis } from './sprites-ennemis';
import { typesBoss, type Boss, type TypeBoss } from './boss';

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

function genererPortes(entree?: Porte): Porte[] {
  const mursDisponibles = murs.filter((mur) => mur !== entree?.mur);
  const couleursDisponibles = couleursPortes.filter((couleur) => couleur !== entree?.couleur);
  const nombre = 1 + tirerIndice(2);
  const portes = entree ? [entree] : [];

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

export default function MiniJeu() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const vignetteRef = useRef<HTMLCanvasElement>(null);
  const choisirRenfortRef = useRef<((renfort: RenfortBoss) => void) | null>(null);
  const premierRenfortRef = useRef<HTMLButtonElement>(null);
  const [partie, setPartie] = useState(0);
  const [decor, setDecor] = useState(0);
  const [vie, setVie] = useState(vieMax);
  const [vieMaxJoueur, setVieMaxJoueur] = useState(vieMax);
  const [choixRenfort, setChoixRenfort] = useState(false);
  const [portesOuvertes, setPortesOuvertes] = useState(false);
  const [arme, setArme] = useState<Arme>('standard');
  const [armeProche, setArmeProche] = useState<Arme | null>(null);
  const [secondesVague, setSecondesVague] = useState(0);
  const [bossAffiche, setBossAffiche] = useState<Pick<Boss, 'type' | 'vie' | 'phase'> | null>(null);
  const [effetAffiche, setEffetAffiche] = useState<{ effet: Effet; secondes: number; numero: number } | null>(null);
  const [subitDegats, setSubitDegats] = useState(false);

  useEffect(() => {
    if (choixRenfort) premierRenfortRef.current?.focus();
  }, [choixRenfort]);

  useEffect(() => {
    const prochainDecor = new Image();
    prochainDecor.src = decorsCombat[(decor + 1) % decorsCombat.length];
  }, [decor]);

  useEffect(() => {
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

    function appuyer(event: KeyboardEvent) {
      const touche = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (!combat.vie || pauseRenfort !== undefined) return;

      if (touche === 'f' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        if (!event.repeat && echangerArme(combat, x + tailleJoueur / 2, y + tailleJoueur / 2, tailleJoueur)) {
          setArme(combat.arme);
          actualiserVignette();
          afficherArmeProche();
        }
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
      if (event.button !== 2 || combat.arme !== 'epee' || pauseRenfort !== undefined) return;

      const cible = positionPointeur(event);
      const degats = Date.now() < finEffet ? effetActif?.degats : undefined;
      lancerVagueEpee(combat, x + tailleJoueur / 2, y + tailleJoueur / 2, cible.x, cible.y, degats);
    }

    function tirer() {
      if (!visee) return;

      const effet = Date.now() < finEffet ? effetActif : undefined;
      tirerJoueur(
        combat,
        x + tailleJoueur / 2,
        y + tailleJoueur / 2,
        visee.x,
        visee.y,
        effet?.degats,
        effet?.cadence,
      );
    }

    function commencerTir(event: PointerEvent) {
      if (event.button !== 0 || !combat.vie || visee || pauseRenfort !== undefined) return;

      (event.currentTarget as HTMLCanvasElement).setPointerCapture(event.pointerId);
      visee = { id: event.pointerId, x: 0, y: 0 };
      mettreAJourVisee(event);
      tirer();
    }

    function arreterTir(event: PointerEvent) {
      if (visee?.id === event.pointerId) visee = undefined;
    }

    function avancer(maintenant: number) {
      const secondes = Math.min((maintenant - derniereImage) / 1000, 0.05);
      derniereImage = maintenant;
      const dx = Number(touches.has('ArrowRight') || touches.has('d'))
        - Number(touches.has('ArrowLeft') || touches.has('q'));
      const dy = Number(touches.has('ArrowDown') || touches.has('s'))
        - Number(touches.has('ArrowUp') || touches.has('z'));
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
        salle += 1;
        const entree = creerPorte(mursOpposes[porteFranchie.mur], porteFranchie.couleur);
        portes = genererPortes(entree);
        ouverturePortes = 0;
        setPortesOuvertes(false);
        const typeBoss = salle === prochainBoss.salle ? prochainBoss.type : undefined;
        preparerSalleCombat(combat, typeBoss, salle - (premiereVictoireBoss ?? salle));

        if (typeBoss) {
          trancheBoss += 1;
          prochainBoss = planifierBoss(trancheBoss);
          afficherBoss();
        }
        const position = positionEntree(entree.mur);
        x = position.x;
        y = position.y;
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
      const protectionAvant = combat.invulnerableJusqua;
      const vieBossAvant = combat.boss?.vie;
      const phaseBossAvant = combat.boss?.phase;
      avancerCombat(combat, x + tailleJoueur / 2, y + tailleJoueur / 2, tailleJoueur, secondes);

      afficherArmeProche();
      if (combat.boss?.vie !== vieBossAvant || combat.boss?.phase !== phaseBossAvant) afficherBoss();
      if (vieBossAvant !== undefined && !combat.boss && combat.vie > 0) {
        premiereVictoireBoss ??= salle;
        setDecor((courant) => (courant + 1) % decorsCombat.length);
        pauseRenfort = Date.now();
        arreter();
        setChoixRenfort(true);
      }

      const tempsVague = combat.arme === 'epee' ? Math.max(0, Math.ceil(combat.prochaineVague - combat.temps)) : 0;
      if (tempsVague !== dernierTempsVague) {
        dernierTempsVague = tempsVague;
        setSecondesVague(tempsVague);
      }

      if (salleTerminee(combat) && ouverturePortes < 1) {
        ouverturePortes = Math.min(1, ouverturePortes + secondes * 4);
        if (ouverturePortes === 1) setPortesOuvertes(true);
      }

      if (combat.vie !== vieAvant) setVie(combat.vie);
      if (combat.invulnerableJusqua !== protectionAvant) {
        setSubitDegats(true);
        window.clearTimeout(finSignalDegats);
        finSignalDegats = window.setTimeout(() => setSubitDegats(false), 230);
      }

      dessiner();
      if (combat.vie > 0) {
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
  }, [partie]);

  function rejouer() {
    setVie(vieMax);
    setVieMaxJoueur(vieMax);
    setChoixRenfort(false);
    setDecor(0);
    setSubitDegats(false);
    setPortesOuvertes(false);
    setArme('standard');
    setArmeProche(null);
    setSecondesVague(0);
    setBossAffiche(null);
    setPartie((numero) => numero + 1);
  }

  const profilBoss = bossAffiche ? typesBoss[bossAffiche.type] : undefined;

  return (
    <section className="mini-jeu" aria-labelledby="titre-jeu">
      <div className="arene-jeu">
        <div
          className="cadre-jeu"
          data-bonus={effetAffiche?.effet.bonus ?? false}
          data-degats={subitDegats}
        >
          <header className="entete-jeu">
            <h1 id="titre-jeu">Mémoire 2046</h1>
            <div className="infos-jeu">
              <span className="vie-jeu">Vie {formatVie.format(vie)}/{vieMaxJoueur}</span>
              <span className="arme-jeu" role="status">
                <canvas ref={vignetteRef} width={128} height={70} aria-hidden="true" />
                {nomArme(arme)}
              </span>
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
            </div>
          </header>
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
            {armeProche && vie > 0 && (
              <div className="echange-jeu">
                <kbd>F</kbd> Échanger contre {nomArme(armeProche)}
              </div>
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
            {vie === 0 && (
              <div className="fin-jeu">
                <p>Partie terminée</p>
                <button type="button" onClick={rejouer}>Rejouer</button>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="commandes-jeu">
        ZQSD ou flèches pour bouger · {arme === 'epee' ? 'Clic gauche pour frapper et parer les tirs lourds · Clic droit pour la vague' : 'Maintiens le clic pour tirer'}
        {' · F près d’une arme pour l’échanger'}
      </p>
    </section>
  );
}
