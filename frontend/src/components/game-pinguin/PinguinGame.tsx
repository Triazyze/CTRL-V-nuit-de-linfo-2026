import { useEffect, useRef, type RefObject } from 'react';
import PinguSprite from './PinguinSprite';
import usePinguPlatformer from './usePinguPlatformer';

type PinguGameProps = {
  mapRef: RefObject<HTMLElement | null>;
  jumpHeightRatio?: number;
  onExit: () => void;
};

export default function PinguGame({ mapRef, jumpHeightRatio, onExit }: PinguGameProps) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLSpanElement>(null);
  usePinguPlatformer({ arenaRef, playerRef, mapRef, jumpHeightRatio });

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) onExit();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit]);

  return (
    <div ref={arenaRef} tabIndex={-1} aria-label="Zone de jeu de Pingu" className="pointer-events-none absolute inset-0 z-0 outline-none">
      <PinguSprite ref={playerRef} className="absolute top-0 left-0 z-20 h-16 w-12 will-change-transform drop-shadow-lg" />
      <p className="sr-only">Flèches gauche et droite pour avancer, flèche haut pour sauter. Échap pour cacher Pingu.</p>
    </div>
  );
}
