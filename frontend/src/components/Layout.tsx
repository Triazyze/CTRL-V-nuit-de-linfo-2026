import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { SALLES } from '../musee/salles';
import PinguSprite from './game-pinguin/PinguinSprite';

export type PinguControls = {
  isPinguPlaying: boolean;
  setPinguPlaying: Dispatch<SetStateAction<boolean>>;
};

export default function Layout() {
  const location = useLocation();
  const [isPinguPlaying, setPinguPlaying] = useState(false);
  const isMuseumPage = location.pathname === '/' || SALLES.some((salle) => salle.chemin === location.pathname);

  useEffect(() => {
    if (!isMuseumPage) setPinguPlaying(false);
  }, [isMuseumPage]);

  return (
    <div className="flex min-h-svh flex-col">
      <header className="relative z-10 flex h-20 shrink-0 items-center border-b border-nuit-yellow/45 bg-nuit-night/85 px-4 shadow-[0_12px_38px_rgba(9,22,70,0.25)] backdrop-blur-md sm:px-8">
        <Link
          to="/"
          aria-label="Retour au menu principal"
          title="Accueil"
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-nuit-yellow bg-nuit-yellow/10 text-nuit-yellow shadow-[0_0_24px_rgba(255,218,71,0.18)] transition-colors hover:bg-nuit-yellow hover:text-nuit-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8">
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v11h14V9M9 20v-7h6v7" />
          </svg>
        </Link>
        <span className="pointer-events-none absolute left-1/2 w-[calc(100%-10rem)] -translate-x-1/2 text-center font-display text-[clamp(0.9rem,2.3vw,1.9rem)] font-black leading-tight tracking-[-0.03em] text-nuit-white uppercase drop-shadow-[0_0_18px_rgba(255,218,71,0.18)]">
          Musée des inventions du futur
        </span>
        {isMuseumPage && (
          <button
            type="button"
            aria-label={isPinguPlaying ? 'Cacher Pingu' : 'Afficher Pingu'}
            aria-pressed={isPinguPlaying}
            title={isPinguPlaying ? 'Cacher Pingu' : 'Afficher Pingu : ← → pour avancer, ↑ pour sauter'}
            onClick={() => setPinguPlaying((playing) => !playing)}
            className="absolute right-4 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border border-nuit-cyan/70 bg-nuit-cyan/5 shadow-[0_0_22px_rgba(32,182,196,0.16)] transition-colors hover:bg-nuit-cyan/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white sm:right-8"
          >
            <PinguSprite className="h-15 w-25" frame={isPinguPlaying ? 3 : 0} />
          </button>
        )}
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <Outlet context={{ isPinguPlaying, setPinguPlaying } satisfies PinguControls} />
      </main>
      <footer className="relative z-10 border-t border-nuit-yellow/35 bg-nuit-night/85 px-4 py-5 text-center font-sans text-xs font-semibold tracking-[0.12em] uppercase backdrop-blur-md">
        <nav aria-label="Informations du site" className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/a-propos">
            À propos
          </Link>
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/confidentialite">
            Confidentialité
          </Link>
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/mentions-legales">
            Mentions légales
          </Link>
        </nav>
      </footer>
    </div>
  );
}
