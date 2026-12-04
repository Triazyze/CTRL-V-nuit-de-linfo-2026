import { useEffect, useRef, type RefObject } from 'react';
import PinguSprite from './PinguinSprite';
import usePinguPlatformer from './usePinguPlatformer';
import type { PinguPosition, PinguVirtualInput } from './usePinguPlatformer';
import VirtualJoystick from '../VirtualJoystick';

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
  const virtualInputRef = useRef<PinguVirtualInput>({ x: 0, y: 0 });
  const interactRef = useRef<(() => void) | null>(null);
  usePinguPlatformer({ arenaRef, playerRef, mapRef, positionRef, virtualInputRef, interactRef, jumpHeightRatio });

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
      <div className="touch-controls pointer-events-none absolute inset-x-3 bottom-0 z-30 items-end justify-between gap-3">
        <div className="pointer-events-auto">
          <VirtualJoystick compact label="Déplacer Pingu" onChange={(direction) => { virtualInputRef.current = direction; }} />
        </div>
        <button type="button" className="pointer-events-auto mb-4 min-h-12 rounded-full border-2 border-nuit-yellow bg-nuit-night/90 px-4 font-display font-bold text-nuit-white shadow-lg touch-manipulation" onClick={() => interactRef.current?.()}>
          Interagir
        </button>
      </div>
      <p className="sr-only">Flèches gauche et droite ou Q et D pour avancer, flèche haut ou Z pour sauter, flèche bas ou S pour descendre, espace pour interagir avec un élément proche. Sur écran tactile, utilise le joystick pour avancer, sauter ou descendre, et le bouton Interagir. Échap pour cacher Pingu.</p>
    </div>
  );
}
