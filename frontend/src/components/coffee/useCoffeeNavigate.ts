import { useCallback, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { createLoader, type LithaLoader } from 'litha-espresso';

// Après le choix de la boisson, la caméra dézoome puis zoome sur l'écoulement :
// le chargement simulé démarre quand elle arrive.
const ZOOM_MS = 2200;

// Une seule machine à la fois, même si plusieurs composants la déclenchent.
let current: LithaLoader | null = null;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Résolue après le prochain affichage à l'écran (deux images : rendu puis peinture).
const nextPaint = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

// Chargement simulé, comme sur la page de démo du loader : des paliers irréguliers, environ 7 secondes.
async function simulateLoading(loader: LithaLoader) {
  for (let progress = 0; progress < 100; progress += 1 + Math.random() * 3) {
    if (!loader.isOpen) return;
    loader.setProgress(progress);
    await wait(90 + Math.random() * 160);
  }
  loader.setProgress(100);
}

/**
 * Navigation « pause café » : la machine Litha prépare la boisson choisie, puis la page
 * de destination s'affiche derrière quand la tasse est servie sur le comptoir.
 * Les clics avec Ctrl, Cmd, Maj… gardent le comportement normal du lien.
 */
export function useCoffeeNavigate() {
  const navigate = useNavigate();

  return useCallback(
    (event: MouseEvent<Element>, path: string) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (current?.isOpen) return;

      const loader = createLoader({
        sound: true,
        onChoose: () => void wait(ZOOM_MS).then(() => simulateLoading(loader)),
        // La page change sous la crème. flushSync force React à afficher la nouvelle page
        // tout de suite (sinon le rendu peut arriver après le fondu, et l'on revoit l'accueil).
        // La promesse indique au loader quand la page est réellement affichée.
        onServed: async () => {
          await navigate(path, { flushSync: true });
          window.scrollTo(0, 0);
          await nextPaint();
        },
      });
      current = loader.start();
    },
    [navigate],
  );
}
