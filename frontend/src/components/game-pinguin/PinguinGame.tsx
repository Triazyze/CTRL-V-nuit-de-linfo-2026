import { useEffect, useRef, type RefObject } from 'react';
import PinguSprite from './PinguinSprite';
import usePinguPlatformer from './usePinguPlatformer';
import type { PinguPosition } from './usePinguPlatformer';

type PinguGameProps = {
  mapRef: RefObject<HTMLElement | null>;
  positionRef: RefObject<PinguPosition | null>;
  jumpHeightRatio?: number;
  foreground?: boolean;
  onExit: () => void;
};

export default function PinguGame({ mapRef, positionRef, jumpHeightRatio, foreground = false, onExit }: PinguGameProps) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLSpanElement>(null);
  usePinguPlatformer({ arenaRef, playerRef, mapRef, positionRef, jumpHeightRatio });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open], .litha-overlay')) onExit();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit]);

  return (
    <div ref={arenaRef} tabIndex={-1} aria-label="Zone de jeu de Pingu" className={`pointer-events-none absolute inset-0 outline-none ${foreground ? 'z-20' : 'z-0'}`}>
      <PinguSprite ref={playerRef} className="absolute top-0 left-0 z-20 h-16 w-12 will-change-transform drop-shadow-lg" />
      <p className="sr-only">Flèches gauche et droite ou Q et D pour avancer, flèche haut ou Z pour sauter, flèche bas ou S pour descendre, espace pour interagir avec un élément proche. Échap pour cacher Pingu.</p>
    </div>
  );
}
