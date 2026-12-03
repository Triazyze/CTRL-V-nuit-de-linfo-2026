import './jeu.css';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  avancerCombat, creerCombat, dessinerCombat, nomArme, preparerSalleCombat, salleTerminee, spritesArmes,
  tirerJoueur, vieMax, type Arme, type ImagesArmes,
} from './combat';
import { vieBossMax, type Boss } from './boss';

const largeur = 640;
const hauteur = 360;
const tailleJoueur = 24;
const vitesseNormale = 220;
const reponseMouvement = 45;
const dureeEffet = 6000;
const ouverture = 112;
const epaisseur = 24;
const margePorte = 32;
const limiteDroite = largeur - tailleJoueur;
const limiteBasse = hauteur - tailleJoueur;
const centreX = limiteDroite / 2;
const centreY = limiteBasse / 2;

const murs = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const;
const couleursPortes = ['#ed7398', '#63b4ff', '#fcaf61', '#b69cff'];
const commandes = new Set<string>([...murs, 'z', 'q', 's', 'd']);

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

function tirerIndice(nombre: number) {
  return Math.floor(Math.random() * nombre);
}

function tirerSalleBoss(tranche: number) {
  return tranche * 10 + 8 + tirerIndice(3);
}

const attaquesBoss = ['Éventail ciblé', 'Salves circulaires', 'Salves alternées'];

function genererPortes(): Porte[] {
  const mursDisponibles = [...murs];
  const couleursDisponibles = [...couleursPortes];
  const nombre = 1 + tirerIndice(2);

  return Array.from({ length: nombre }, () => {
    const [mur] = mursDisponibles.splice(tirerIndice(mursDisponibles.length), 1);
    const [couleur] = couleursDisponibles.splice(tirerIndice(couleursDisponibles.length), 1);
    const horizontale = mur === 'ArrowUp' || mur === 'ArrowDown';
    const longueurMur = horizontale ? largeur : hauteur;
    const position = margePorte + tirerIndice(longueurMur - ouverture - 2 * margePorte + 1);

    if (horizontale) {
      const y = mur === 'ArrowUp' ? 0 : hauteur - epaisseur;
      return { mur, x: position, y, largeur: ouverture, hauteur: epaisseur, couleur };
    }

    const x = mur === 'ArrowLeft' ? 0 : largeur - epaisseur;
    return { mur, x, y: position, largeur: epaisseur, hauteur: ouverture, couleur };
  });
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
  const [partie, setPartie] = useState(0);
  const [vie, setVie] = useState(vieMax);
  const [portesOuvertes, setPortesOuvertes] = useState(false);
  const [arme, setArme] = useState<Arme>('standard');
  const [bossAffiche, setBossAffiche] = useState<Pick<Boss, 'vie' | 'phase'> | null>(null);
  const [effetAffiche, setEffetAffiche] = useState<{ effet: Effet; secondes: number } | null>(null);
  const [subitDegats, setSubitDegats] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const contexte = canvas?.getContext('2d');
    if (!canvas || !contexte) return;

    const combat = creerCombat(largeur, hauteur);
    const images: ImagesArmes = {};
    for (const arme of ['pompe', 'laser'] as const) {
      const image = new Image();
      image.src = spritesArmes[arme].url;
      images[arme] = image;
    }

    const touches = new Set<string>();
    let x = centreX;
    let y = centreY;
    let vitesseX = 0;
    let vitesseY = 0;
    let derniereImage = performance.now();
    let image = 0;
    let salle = 1;
    let trancheBoss = 0;
    let salleBoss = tirerSalleBoss(trancheBoss);
    let portes = genererPortes();
    let ouverturePortes = 0;
    let effetActif: Effet | undefined;
    let finEffet = 0;
    let minuterie: number | undefined;
    let finSignalDegats: number | undefined;
    let visee: { id: number; x: number; y: number } | undefined;

    function activerEffet(effet: Effet) {
      window.clearInterval(minuterie);
      effetActif = effet;
      finEffet = Date.now() + dureeEffet;

      function afficherTempsRestant() {
        const secondes = Math.ceil((finEffet - Date.now()) / 1000);

        if (secondes <= 0) {
          window.clearInterval(minuterie);
          setEffetAffiche(null);
          return;
        }

        setEffetAffiche((affichage) =>
          affichage?.effet === effet && affichage.secondes === secondes ? affichage : { effet, secondes },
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
      setBossAffiche(boss ? { vie: boss.vie, phase: boss.phase } : null);
    }

    const dessiner = () => {
      contexte.clearRect(0, 0, largeur, hauteur);

      if (salle % 2 === 0) {
        contexte.fillStyle = '#273851';
        contexte.fillRect(0, 0, largeur, hauteur);
      }

      for (const porte of portes) {
        dessinerPorte(contexte, porte, ouverturePortes);
      }

      contexte.fillStyle = '#edf7fc';
      contexte.font = '16px sans-serif';
      contexte.fillText(`Salle ${salle}`, 16, 28);

      dessinerCombat(contexte, combat, images);
      contexte.fillStyle = combat.temps < combat.invulnerableJusqua ? '#ffb8a8' : '#70f1ce';
      contexte.fillRect(x, y, tailleJoueur, tailleJoueur);
    };

    dessiner();

    function appuyer(event: KeyboardEvent) {
      const touche = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (!combat.vie || !commandes.has(touche)) return;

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

    function mettreAJourVisee(event: PointerEvent) {
      if (visee?.id !== event.pointerId) return;

      const cadre = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
      visee.x = ((event.clientX - cadre.left) / cadre.width) * largeur;
      visee.y = ((event.clientY - cadre.top) / cadre.height) * hauteur;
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
      if (event.button !== 0 || !combat.vie || visee) return;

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

      if (ouverturePortes === 1 && portes.some((porte) => franchitPorte(porte, x, y))) {
        salle += 1;
        portes = genererPortes();
        ouverturePortes = 0;
        setPortesOuvertes(false);
        const estSalleBoss = salle === salleBoss;

        if (estSalleBoss) {
          preparerSalleCombat(combat, true);
          trancheBoss += 1;
          salleBoss = tirerSalleBoss(trancheBoss);
          afficherBoss();
        } else {
          const armeAuSol = salle === 2 || tirerIndice(2) === 0 ? 'laser' : 'pompe';
          preparerSalleCombat(combat, false, armeAuSol);
        }
        x = centreX;
        y = centreY;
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
      const armeAvant = combat.arme;
      const vieBossAvant = combat.boss?.vie;
      avancerCombat(combat, x + tailleJoueur / 2, y + tailleJoueur / 2, tailleJoueur, secondes);

      if (combat.arme !== armeAvant) setArme(combat.arme);
      if (combat.boss?.vie !== vieBossAvant) afficherBoss();

      if (salleTerminee(combat) && ouverturePortes < 1) {
        ouverturePortes = Math.min(1, ouverturePortes + secondes * 4);
        if (ouverturePortes === 1) setPortesOuvertes(true);
      }

      if (combat.vie !== vieAvant) {
        setVie(combat.vie);
        setSubitDegats(true);
        window.clearTimeout(finSignalDegats);
        finSignalDegats = window.setTimeout(() => setSubitDegats(false), 230);
      }

      dessiner();
      if (combat.vie > 0) {
        image = window.requestAnimationFrame(avancer);
      } else {
        window.clearInterval(minuterie);
        setEffetAffiche(null);
      }
    }

    canvas.addEventListener('pointerdown', commencerTir);
    canvas.addEventListener('pointermove', mettreAJourVisee);
    canvas.addEventListener('lostpointercapture', arreterTir);
    window.addEventListener('keydown', appuyer);
    window.addEventListener('keyup', relacher);
    window.addEventListener('blur', arreter);
    image = window.requestAnimationFrame(avancer);

    return () => {
      window.cancelAnimationFrame(image);
      canvas.removeEventListener('pointerdown', commencerTir);
      canvas.removeEventListener('pointermove', mettreAJourVisee);
      canvas.removeEventListener('lostpointercapture', arreterTir);
      window.clearTimeout(finSignalDegats);
      window.removeEventListener('keydown', appuyer);
      window.removeEventListener('keyup', relacher);
      window.removeEventListener('blur', arreter);
      window.clearInterval(minuterie);
    };
  }, [partie]);

  function rejouer() {
    setVie(vieMax);
    setSubitDegats(false);
    setPortesOuvertes(false);
    setArme('standard');
    setBossAffiche(null);
    setPartie((numero) => numero + 1);
  }

  return (
    <main className="mini-jeu">
      <header className="entete-jeu">
        <Link to="/" className="retour-jeu">← Musée</Link>
        <h1>Mémoire 2046</h1>
        <div className="infos-jeu">
          <span className="vie-jeu">Vie {vie}/{vieMax}</span>
          <span className="arme-jeu" role="status">
            {arme !== 'standard' && <img src={spritesArmes[arme].url} alt="" />}
            {nomArme(arme)}
          </span>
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
      <div className="arene-jeu">
        <div
          className="cadre-jeu"
          data-bonus={effetAffiche?.effet.bonus ?? false}
          data-degats={subitDegats}
        >
          <canvas ref={canvasRef} width={largeur} height={hauteur} className="salle-jeu" aria-label="Arène de Mémoire 2046" />
          {bossAffiche && vie > 0 && (
            <div className="boss-jeu">
              <div>
                <strong>Gardien des archives</strong>
                <span>Phase {bossAffiche.phase}/3 · {attaquesBoss[bossAffiche.phase - 1]}</span>
              </div>
              <progress max={vieBossMax} value={bossAffiche.vie} aria-label="Vie du boss" />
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
      <p className="commandes-jeu">ZQSD ou flèches pour bouger · Maintiens le clic pour tirer · Passe sur une arme pour l’équiper</p>
    </main>
  );
}
