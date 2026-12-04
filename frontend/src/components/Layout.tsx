import { useEffect, useRef, useState, type Dispatch, type RefObject, type SetStateAction } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { SALLES } from '../musee/salles';
import PinguSprite from './game-pinguin/PinguinSprite';
import type { PinguPosition } from './game-pinguin/usePinguPlatformer';

export type PinguControls = {
  isPinguPlaying: boolean;
  setPinguPlaying: Dispatch<SetStateAction<boolean>>;
  pinguPositionRef: RefObject<PinguPosition | null>;
  casseSiteActive: boolean;
  setCasseSiteActive: Dispatch<SetStateAction<boolean>>;
  brokenBricks: Set<string>;
  setBrokenBricks: Dispatch<SetStateAction<Set<string>>>;
};

const INFO_PATHS = new Set(['/a-propos', '/confidentialite', '/mentions-legales']);
const PINGU_MOBILE_QUERY = '(max-width: 1023px), (pointer: coarse)';

export default function Layout() {
  const location = useLocation();
  const [isPinguPlaying, setPinguPlaying] = useState(false);
  const [isPinguMobile, setIsPinguMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(PINGU_MOBILE_QUERY).matches,
  );
  const [casseSiteActive, setCasseSiteActive] = useState(false);
  const [brokenBricks, setBrokenBricks] = useState<Set<string>>(() => new Set());
  const pinguPositionRef = useRef<PinguPosition | null>(null);
  const isInfoPage = INFO_PATHS.has(location.pathname);
  const isLaserPage = location.pathname === '/jeux';
  const isSecretPage = location.pathname === '/SecretPage';
  const isPinguPage = location.pathname === '/' || isInfoPage
    || SALLES.some((salle) => salle.chemin === location.pathname);

  useEffect(() => {
    const mediaQuery = window.matchMedia(PINGU_MOBILE_QUERY);
    const update = () => setIsPinguMobile(mediaQuery.matches);
    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!isPinguPage || isPinguMobile) setPinguPlaying(false);
  }, [isPinguPage, isPinguMobile]);

  useEffect(() => {
    if (location.pathname !== '/') {
      setCasseSiteActive(false);
      setBrokenBricks(new Set());
    }
  }, [location.pathname]);

  return (
    <div className={`flex flex-col ${isLaserPage || isSecretPage ? 'h-dvh overflow-hidden' : isInfoPage ? 'min-h-svh md:h-dvh md:overflow-hidden' : 'min-h-svh'}`}>
      <header inert={casseSiteActive} className={`relative z-40 flex h-16 shrink-0 items-center border-b-2 px-2 transition-all sm:h-20 sm:px-8 ${brokenBricks.has('nav-bar') ? 'border-transparent bg-transparent' : 'border-nuit-yellow bg-[#0b1957]/95 shadow-[0_0_22px_#ffcc59,0_12px_38px_rgba(9,22,70,0.35)] backdrop-blur-md'}`}>
        <span data-casse-brique="nav-bar" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1" />
        <Link
          to="/"
          data-casse-brique="nav-home"
          data-casse-shape="circle"
          aria-label="Retour au menu principal"
          title="Accueil"
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-nuit-yellow bg-[#142575] text-nuit-yellow shadow-[0_0_20px_#ffda47,inset_0_0_14px_#4d53a5] transition-all hover:bg-nuit-yellow hover:text-nuit-night focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white sm:h-14 sm:w-14 ${brokenBricks.has('nav-home') ? 'pointer-events-none scale-50 opacity-0' : ''}`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 sm:h-8 sm:w-8">
            <path d="m3 10 9-7 9 7" />
            <path d="M5 9v11h14V9M9 20v-7h6v7" />
          </svg>
        </Link>
        <span data-casse-brique="nav-title" className={`pointer-events-none min-w-0 flex-1 px-2 text-center font-display text-xs font-black leading-tight tracking-[.015em] text-nuit-white uppercase drop-shadow-[0_0_18px_#8faeff] transition-all sm:absolute sm:left-1/2 sm:w-[calc(100%-10rem)] sm:-translate-x-1/2 sm:text-[clamp(0.9rem,2.3vw,1.9rem)] ${brokenBricks.has('nav-title') ? 'scale-50 opacity-0' : ''}`}>
          Musée des inventions du futur
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-1 left-1/2 h-px w-[min(34rem,45%)] -translate-x-1/2 bg-gradient-to-r from-transparent via-nuit-yellow to-transparent shadow-[0_0_10px_#ffda47]" />
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 text-xs leading-none text-white drop-shadow-[0_0_7px_#ffda47]">✦</span>
        {isPinguPage && !isPinguMobile && (
          <div className="relative z-50 shrink-0 sm:absolute sm:right-8">
            <button
              type="button"
              data-casse-brique="nav-pingu"
              data-casse-shape="rounded"
              aria-label={isPinguPlaying ? 'Cacher Pingu' : 'Jouer avec Pingu'}
              aria-pressed={isPinguPlaying}
              aria-describedby={isPinguPlaying ? 'pingu-controls' : undefined}
              onClick={() => setPinguPlaying((playing) => !playing)}
              className={`flex h-11 cursor-pointer items-center gap-1 rounded-full border-2 border-nuit-cyan bg-nuit-blue px-1 pr-2 text-left text-nuit-white shadow-[0_0_22px_#55cbd6,inset_0_0_12px_#3472be] transition-all hover:bg-nuit-cyan/25 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white sm:h-14 sm:gap-2 sm:px-2 sm:pr-4 ${brokenBricks.has('nav-pingu') ? 'pointer-events-none scale-50 opacity-0' : ''}`}
            >
              <PinguSprite className="h-9 w-9 shrink-0 sm:h-12 sm:w-12" frame={isPinguPlaying ? 3 : 0} />
              <span className="font-display text-sm font-bold leading-tight sm:text-base">
                <span className="sm:hidden">{isPinguPlaying ? 'Cacher' : 'Jouer'}</span>
                <span className="hidden sm:inline">{isPinguPlaying ? 'Cacher Pingu' : 'Jouer avec Pingu'}</span>
              </span>
            </button>
            {isPinguPlaying && (
              <div id="pingu-controls" className="pointer-events-none absolute top-full right-0 mt-2 hidden w-64 rounded-xl border border-nuit-cyan bg-nuit-night/95 p-4 text-sm text-nuit-white shadow-xl backdrop-blur-md sm:block sm:w-72">
                <p className="m-0 mb-2 font-display font-bold text-nuit-yellow">Commandes de Pingu</p>
                <p className="m-0 leading-6">← → ou Q / D : avancer<br />↑ ou Z : sauter<br />↓ ou S : descendre<br />Espace : interagir<br />Échap : cacher Pingu</p>
              </div>
            )}
          </div>
        )}
      </header>
      <main className="flex min-h-0 flex-1 flex-col">
        <Outlet context={{ isPinguPlaying: isPinguPlaying && !isPinguMobile, setPinguPlaying, pinguPositionRef, casseSiteActive, setCasseSiteActive, brokenBricks, setBrokenBricks } satisfies PinguControls} />
      </main>
      <footer className="relative z-40 shrink-0 border-t-2 border-nuit-yellow bg-[#0b1957]/95 px-2 py-3 text-center font-sans text-xs font-semibold tracking-normal uppercase shadow-[0_-8px_24px_rgba(255,218,71,.12)] backdrop-blur-md sm:px-4 sm:py-4 sm:tracking-[0.08em]">
        <nav aria-label="Informations du site" className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 sm:gap-x-7 sm:gap-y-3">
          <span aria-hidden="true" className="hidden h-px w-[min(14vw,15rem)] bg-gradient-to-r from-transparent to-nuit-yellow md:block" />
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/a-propos">
            À propos
          </Link>
          <span aria-hidden="true" className="hidden text-base leading-none text-nuit-yellow drop-shadow-[0_0_9px_#ffda47] sm:inline">✦</span>
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/confidentialite">
            Confidentialité
          </Link>
          <span aria-hidden="true" className="hidden text-base leading-none text-nuit-yellow drop-shadow-[0_0_9px_#ffda47] sm:inline">✦</span>
          <Link className="border-b border-nuit-yellow/35 pb-1 text-nuit-white/85 no-underline transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-yellow" to="/mentions-legales">
            Mentions légales
          </Link>
          <span aria-hidden="true" className="hidden h-px w-[min(14vw,15rem)] bg-gradient-to-l from-transparent to-nuit-yellow md:block" />
        </nav>
      </footer>
    </div>
  );
}
