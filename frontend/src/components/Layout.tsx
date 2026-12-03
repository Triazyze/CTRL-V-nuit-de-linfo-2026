import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import PinguSprite from './game-pinguin/PinguinSprite';

export type PinguControls = {
  isPinguPlaying: boolean;
  setPinguPlaying: Dispatch<SetStateAction<boolean>>;
};

export default function Layout() {
  const location = useLocation();
  const [isPinguPlaying, setPinguPlaying] = useState(false);

  useEffect(() => {
    setPinguPlaying(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-svh flex-col">
      <header className="relative z-10 flex h-20 shrink-0 items-center border-b border-nuit-cream/30 bg-nuit-night/50 px-4 backdrop-blur-sm sm:px-8">
        <Link
          to="/"
          aria-label="Retour au menu principal"
          title="Accueil"
          className="flex h-14 w-14 items-center justify-center rounded-full border border-nuit-yellow text-nuit-yellow transition-colors hover:bg-nuit-yellow hover:text-nuit-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8">
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v11h14V9M9 20v-7h6v7" />
          </svg>
        </Link>
        <span className="pointer-events-none absolute left-1/2 w-[calc(100%-10rem)] -translate-x-1/2 text-center font-serif text-base leading-tight text-nuit-cream sm:text-2xl lg:text-3xl">
          Musée des réussites de l’humanité
        </span>
        {location.pathname === '/' && (
          <button
            type="button"
            aria-label={isPinguPlaying ? 'Cacher Pingu' : 'Afficher Pingu'}
            aria-pressed={isPinguPlaying}
            title={isPinguPlaying ? 'Cacher Pingu' : 'Afficher Pingu : ← → pour avancer, ↑ pour sauter'}
            onClick={() => setPinguPlaying((playing) => !playing)}
            className="absolute right-4 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-nuit-cyan bg-nuit-night/60 transition-colors hover:bg-nuit-cyan/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white sm:right-8"
          >
            <PinguSprite className="h-10 w-[30px]" frame={isPinguPlaying ? 3 : 0} />
          </button>
        )}
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <Outlet context={{ isPinguPlaying, setPinguPlaying } satisfies PinguControls} />
      </main>
      <footer className="border-t border-nuit-cream/30 bg-nuit-night/50 px-4 py-5 text-center font-sans text-sm backdrop-blur-sm">
        <nav aria-label="Informations du site" className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          <Link className="linkFooter" to="/a-propos">
            À propos
          </Link>
          <Link className="linkFooter" to="/confidentialite">
            Confidentialité
          </Link>
          <Link className="linkFooter" to="/mentions-legales">
            Mentions légales
          </Link>
        </nav>
      </footer>
    </div>
  );
}
