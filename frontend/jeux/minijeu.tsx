import './jeu.css';
import { useEffect, useRef } from 'react';

const largeur = 640;
const hauteur = 360;
const tailleJoueur = 24;
const pas = 100;

export default function MiniJeu() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const contexte = canvasRef.current?.getContext('2d');
    if (!contexte) return;

    let x = 100;
    let y = 80;

    const dessiner = () => {
      contexte.clearRect(0, 0, largeur, hauteur);
      contexte.fillStyle = '#70f1ce';
      contexte.fillRect(x, y, tailleJoueur, tailleJoueur);
    };

    dessiner();

    function gererTouche(event: KeyboardEvent) {
      switch (event.key) {
        case 'ArrowRight':
          x += pas;
          break;
        case 'ArrowLeft':
          x -= pas;
          break;
        case 'ArrowDown':
          y += pas;
          break;
        case 'ArrowUp':
          y -= pas;
          break;
        default:
          return;
      }

      event.preventDefault();
      x = Math.max(0, Math.min(largeur - tailleJoueur, x));
      y = Math.max(0, Math.min(hauteur - tailleJoueur, y));
      dessiner();
    }

    window.addEventListener('keydown', gererTouche);
    return () => window.removeEventListener('keydown', gererTouche);
  }, []);

  return <canvas ref={canvasRef} width={largeur} height={hauteur} className="salle-jeu" />;
}
