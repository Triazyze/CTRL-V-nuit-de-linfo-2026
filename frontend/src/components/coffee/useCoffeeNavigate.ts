import { useCallback, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { createLoader, type LithaLoader } from 'litha-espresso';

// La caméra dézoome puis zoome sur l'écoulement avant le chargement simulé.
const ZOOM_MS = 2200;

// Une seule machine à la fois, même si plusieurs composants la déclenchent.
let current: LithaLoader | null = null;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const nextPaint = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

async function simulateLoading(loader: LithaLoader) {
  for (let progress = 0; progress < 100; progress += 1 + Math.random() * 3) {
    if (!loader.isOpen) return;
    loader.setProgress(progress);
    await wait(90 + Math.random() * 160);
  }
  if (loader.isOpen) loader.setProgress(100);
}

/**
 * Navigation « pause café » : la boisson est choisie dans Litha Espresso, puis la
 * destination s'affiche après le service. Le bouton « Passer » ouvre directement
 * la destination et arrête proprement la machine.
 */
export function useCoffeeNavigate() {
  const navigate = useNavigate();

  return useCallback(
    (event: MouseEvent<Element>, path: string) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (current?.isOpen) return;

      let navigating = false;
      let skipButton: HTMLButtonElement | null = null;
      let overlay: HTMLElement | null = null;
      const showDestination = async () => {
        if (navigating) return;
        navigating = true;
        await navigate(path, { flushSync: true });
        window.scrollTo(0, 0);
        await nextPaint();
      };
      const skipCoffee = () => {
        if (!loader.isOpen) return;
        loader.stop();
        void showDestination();
      };
      const onOverlayClick = (clickEvent: globalThis.MouseEvent) => {
        if (clickEvent.target === overlay && !navigating) loader.stop();
      };
      const onCoffeeKeyDown = (keyEvent: KeyboardEvent) => {
        if (!loader.isOpen || !skipButton) return;
        if (keyEvent.key === 'Escape') {
          keyEvent.preventDefault();
          keyEvent.stopImmediatePropagation();
          skipCoffee();
          return;
        }
        if (keyEvent.key !== 'Tab') return;
        const overlay = skipButton.closest<HTMLElement>('.litha-overlay');
        const choices = overlay?.classList.contains('litha-choosing')
          ? Array.from(overlay.querySelectorAll<HTMLButtonElement>('.litha-menu-item'))
          : overlay?.classList.contains('litha-ready')
            ? Array.from(overlay.querySelectorAll<HTMLButtonElement>('.litha-close:not([hidden])'))
            : [];
        const focusables = [...choices, skipButton];
        const index = focusables.indexOf(document.activeElement as HTMLButtonElement);
        const next = index === -1 ? 0 : (index + (keyEvent.shiftKey ? -1 : 1) + focusables.length) % focusables.length;
        keyEvent.preventDefault();
        keyEvent.stopImmediatePropagation();
        focusables[next].focus();
      };

      const loader = createLoader({
        sound: true,
        onChoose: () => void wait(ZOOM_MS).then(() => simulateLoading(loader)),
        onServed: showDestination,
        onClose: () => {
          document.removeEventListener('keydown', onCoffeeKeyDown, true);
          overlay?.removeEventListener('click', onOverlayClick);
          skipButton = null;
          if (current === loader) current = null;
        },
      });

      // Enregistré avant le piège à focus du plugin pour inclure « Passer » dans Tab.
      document.addEventListener('keydown', onCoffeeKeyDown, true);
      current = loader.start();
      overlay = document.querySelector<HTMLElement>('.litha-overlay');
      overlay?.addEventListener('click', onOverlayClick);
      const dialog = overlay?.querySelector<HTMLElement>('.litha-dialog');
      if (dialog) {
        skipButton = document.createElement('button');
        skipButton.type = 'button';
        skipButton.textContent = 'Passer le café →';
        skipButton.className = 'litha-skip mt-3 w-full cursor-pointer rounded-full border border-amber-500 bg-green-900 px-4 py-2 font-semibold text-white shadow-sm transition-colors hover:bg-green-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500';
        skipButton.addEventListener('click', skipCoffee);
        dialog.appendChild(skipButton);
      }
    },
    [navigate],
  );
}
