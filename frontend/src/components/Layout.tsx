import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { SALLES } from '../musee/salles';
import PinguSprite from './game-pinguin/PinguinSprite';

export type PinguControls = {
  isPinguPlaying: boolean;
  setPinguPlaying: Dispatch<SetStateAction<boolean>>;
};

const INFO_PATHS = new Set(['/a-propos', '/confidentialite', '/mentions-legales']);

export default function Layout() {
  const location = useLocation();
  const [isPinguPlaying, setPinguPlaying] = useState(false);
  const isInfoPage = INFO_PATHS.has(location.pathname);
  const isPinguPage = location.pathname === '/' || isInfoPage
    || SALLES.some((salle) => salle.chemin === location.pathname);

  useEffect(() => {
    if (!isPinguPage) setPinguPlaying(false);
  }, [isPinguPage]);

  return (
    <div className={`flex flex-col ${isInfoPage ? 'h-svh overflow-hidden' : 'min-h-svh'}`}>
      <header className="relative z-40 flex h-20 shrink-0 items-center border-b-2 border-nuit-yellow bg-[#0b1957]/95 px-4 shadow-[0_0_22px_#ffcc59,0_12px_38px_rgba(9,22,70,0.35)] backdrop-blur-md sm:px-8">
        <Link
          to="/"
          aria-label="Retour au menu principal"
          title="Accueil"
          className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-nuit-yellow bg-[#142575] text-nuit-yellow shadow-[0_0_20px_#ffda47,inset_0_0_14px_#4d53a5] transition-colors hover:bg-nuit-yellow hover:text-nuit-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8">
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v11h14V9M9 20v-7h6v7" />
          </svg>
        </Link>
        <span className="pointer-events-none absolute left-1/2 w-[calc(100%-10rem)] -translate-x-1/2 text-center font-display text-[clamp(0.9rem,2.3vw,1.9rem)] font-black leading-tight tracking-[.015em] text-nuit-white uppercase drop-shadow-[0_0_18px_#8faeff]">
          Musée des inventions du futur
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1 left-1/2 h-px w-[min(34rem,45%)] -translate-x-1/2 bg-gradient-to-r from-transparent via-nuit-yellow to-transparent shadow-[0_0_10px_#ffda47]" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 text-xs leading-none text-white drop-shadow-[0_0_7px_#ffda47]">✦</span>
        {isPinguPage && (
          <button
            type="button"
            aria-label={isPinguPlaying ? 'Cacher Pingu' : 'Afficher Pingu'}
            aria-pressed={isPinguPlaying}
            title={isPinguPlaying ? 'Cacher Pingu' : 'Afficher Pingu : Q/D pour avancer, Z pour sauter, S pour descendre, Espace pour interagir'}
            onClick={() => setPinguPlaying((playing) => !playing)}
            className="absolute right-4 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full border-2 border-nuit-cyan bg-[#13256d] shadow-[0_0_20px_#55cbd6,inset_0_0_12px_#3472be] transition-colors hover:bg-nuit-cyan/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white sm:right-8"
          >
            <PinguSprite className="h-15 w-25" frame={isPinguPlaying ? 3 : 0} />
          </button>
        )}
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <Outlet context={{ isPinguPlaying, setPinguPlaying } satisfies PinguControls} />
      </main>
      <footer className="relative z-40 shrink-0 border-t-2 border-nuit-yellow bg-[#0b1957]/95 px-4 py-4 text-center font-sans text-xs font-semibold tracking-[0.08em] uppercase shadow-[0_-8px_24px_rgba(255,218,71,.12)] backdrop-blur-md">
        <nav aria-label="Informations du site" className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
          <span aria-hidden="true" className="hidden h-px w-[min(14vw,15rem)] bg-gradient-to-r from-transparent to-nuit-yellow md:block" />
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/a-propos">
            À propos
          </Link>
          <span aria-hidden="true" className="text-base leading-none text-nuit-yellow drop-shadow-[0_0_9px_#ffda47]">✦</span>
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/confidentialite">
            Confidentialité
          </Link>
          <span aria-hidden="true" className="text-base leading-none text-nuit-yellow drop-shadow-[0_0_9px_#ffda47]">✦</span>
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/mentions-legales">
            Mentions légales
          </Link>
          <span aria-hidden="true" className="hidden h-px w-[min(14vw,15rem)] bg-gradient-to-l from-transparent to-nuit-yellow md:block" />
        </nav>
      </footer>
    </div>
  );
}
