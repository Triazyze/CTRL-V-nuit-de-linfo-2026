import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useOutletContext } from "react-router-dom";
import type { PinguControls } from "../Layout";
import { useCoffeeNavigate } from "../coffee/useCoffeeNavigate";
import PinguGame from "../game-pinguin/PinguinGame";
import MuseumMapArtwork from "./MuseumMapArtwork";
import CasseSite from "./CasseSite";
import DraggableShakingImage from "../../pages/BugDraggableImage"; // Ajuste le chemin selon l'emplacement exact de ton fichier
import SecretPortal from '../../pages/SecretBox';


const galleries = [
  { number: "01", years: "2026 – 2031", path: "/2026-2031", color: "#b59aff", glow: "rgba(124,92,255,.65)", position: "0%" },
  { number: "02", years: "2031 – 2036", path: "/2031-2036", color: "#f2c200", glow: "rgba(242,194,0,.65)", position: "33.333%" },
  { number: "03", years: "2036 – 2041", path: "/2036-2041", color: "#ffb469", glow: "rgba(232,113,29,.65)", position: "66.667%" },
  { number: "04", years: "2041 – 2046", path: "/2041-2046", color: "#55eaff", glow: "rgba(0,229,255,.65)", position: "100%" },
] as const;
const KONAMI = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];

export default function MuseumMap() {
  const mapRef = useRef<HTMLElement>(null);
  const backgroundRef = useRef<HTMLDivElement>(null);
  const { isPinguPlaying, setPinguPlaying, pinguPositionRef, casseSiteActive, setCasseSiteActive, brokenBricks, setBrokenBricks } = useOutletContext<PinguControls>();
  const [gameRun, setGameRun] = useState(0);
  const [clears, setClears] = useState(0);
  const [score, setScore] = useState(0);
  const [hyperArmed, setHyperArmed] = useState(false);
  const [hyperMode, setHyperMode] = useState(false);
  const resumePinguRef = useRef(false);
  // Entrer dans une galerie passe par une pause café (machine Litha), puis la galerie s'affiche.
  const openGallery = useCoffeeNavigate();

  const breakBrick = useCallback((id: string) => {
    setBrokenBricks((previous) => new Set(previous).add(id));
    setScore((previous) => previous + 100);
  }, []);
  useEffect(() => {
    let position = 0;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.target instanceof HTMLElement && event.target.closest('input, textarea, [contenteditable="true"]')) return;
      const key = event.key.toLowerCase();
      position = key === KONAMI[position] ? position + 1 : key === KONAMI[0] ? 1 : 0;
      if (position === KONAMI.length) {
        setHyperArmed(true);
        position = 0;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const quitCasseSite = useCallback(() => {
    setCasseSiteActive(false);
    setBrokenBricks(new Set());
    if (resumePinguRef.current) setPinguPlaying(true);
  }, [setPinguPlaying]);
  const restartCasseSite = useCallback((cleared: boolean) => {
    if (cleared) setClears((count) => count + 1);
    else setScore(0);
    setBrokenBricks(new Set());
    setGameRun((run) => run + 1);
  }, []);

  function startCasseSite() {
    resumePinguRef.current = isPinguPlaying;
    setPinguPlaying(false);
    setClears(0);
    setScore(0);
    setHyperMode(hyperArmed);
    setHyperArmed(false);
    setBrokenBricks(new Set());
    setCasseSiteActive(true);
  }

  return (
    <section
      ref={mapRef}
      className="relative isolate min-h-175 flex-1 overflow-hidden bg-[#101f67] lg:min-h-147.5"
      aria-label="Plan du musée des inventions du futur"
    >
      <div ref={backgroundRef} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[url('/museum-hall-2026.png')] bg-cover bg-center" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,15,68,.08)_0%,transparent_46%,rgba(7,15,69,.25)_100%)]" />
      <MuseumMapArtwork brokenBricks={brokenBricks} />

      {/* box secrète */}
    <div className="absolute top-100 left-5 z-50">
      <SecretPortal />
    </div>

    {/* Première statue à gauche (déplaçable) */}
      <div className={`absolute left-[6%] bottom-[12%] z-20 transition-opacity duration-300 ${brokenBricks.has('statue-left') ? 'pointer-events-none opacity-0' : ''}`} style={{ transform: 'translateX(-184px) translateY(96px) scale(0.4)' }}>
        <DraggableShakingImage src="/Bug/statue.png" alt="Statue mystérieuse" casseBrique="statue-left" />
      </div>

      {/* Deuxième statue à droite (statique, en dur, inversée) */}
      <div className={`absolute right-[6%] bottom-[12%] z-20 transition-opacity duration-300 ${brokenBricks.has('statue-right') ? 'pointer-events-none opacity-0' : ''}`} style={{ transform: 'scaleX(-1) translateX(-170px) translateY(78px) scale(0.4)'}}>
        <img 
          src="/Bug/statue.png" 
          alt="Statue fixe" 
          data-casse-brique="statue-right"
          className="w-64 rounded shadow-lg select-none pointer-events-none" 
        />
      </div>

      <p className="pointer-events-none absolute inset-x-4 top-[8%] z-10 m-0 text-center font-display text-xl font-black tracking-[.04em] text-nuit-cream drop-shadow-[0_0_16px_#ffcc6a] lg:hidden">
        4 inventions · 4 époques
      </p>

      <div inert={casseSiteActive} className="pointer-events-none absolute inset-x-[5%] top-[35%] z-10 grid h-[47%] grid-cols-2 gap-x-4 gap-y-7 lg:inset-x-[7%] lg:top-[28%] lg:h-[43%] lg:grid-cols-[1fr_1fr_1.42fr_1fr_1fr] lg:gap-x-[2.4%] lg:gap-y-0">
        {galleries.map((gallery, index) => (
          <div key={gallery.path} className={`relative min-h-0 ${index === 2 ? "lg:col-start-4" : ""}`}>
            <Link
              to={gallery.path}
              onClick={(event) => openGallery(event, gallery.path)}
              data-pingu-interact=""
              data-pingu-surface="top"
              data-casse-brique={`card-${index}`}
              data-casse-shape="rounded"
              aria-label={`Entrer dans la galerie ${gallery.years}`}
              className={`group pointer-events-auto relative box-border flex h-[88%] w-full flex-col items-center overflow-hidden rounded-t-[22%_11%] rounded-b-md border-3 bg-[#102e80] text-center no-underline shadow-[0_0_0_3px_#1c347e,inset_0_0_16px_#fff4ad,0_0_20px_var(--gallery-glow)] transition-all duration-300 hover:brightness-125 hover:shadow-[0_0_0_3px_#1c347e,inset_0_0_24px_#fff4ad,0_0_35px_var(--gallery-glow)] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-nuit-white ${brokenBricks.has(`card-${index}`) ? 'pointer-events-none scale-75 opacity-0' : ''}`}
              style={{ borderColor: gallery.color, "--gallery-glow": gallery.glow } as CSSProperties}
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 bg-[url('/museum-eras-2026.png')] bg-no-repeat"
                style={{ backgroundSize: "400% 100%", backgroundPosition: `${gallery.position} center` }}
              />
              <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/75 via-black/25 to-transparent" />
              <span className="relative mt-3 font-display text-[clamp(2rem,4vw,4rem)] font-black leading-none drop-shadow-[0_0_12px_#1739a9] lg:mt-[7%]" style={{ color: gallery.color }}>{gallery.number}</span>
              <span className="relative mt-1 whitespace-nowrap font-display text-[clamp(.85rem,1.35vw,1.45rem)] font-black leading-tight text-white drop-shadow-[0_2px_8px_#04143f]">{gallery.years}</span>
              <span className="relative mt-auto mb-2 flex h-8 w-[44%] items-center justify-center rounded-full border border-nuit-cream bg-[#152b86]/90 font-display text-lg font-bold text-nuit-yellow shadow-[0_0_12px_#ffda47] group-hover:bg-nuit-yellow group-hover:text-[#10215c] lg:mb-3" aria-hidden="true">→</span>
            </Link>
            <span data-pingu-surface="top" data-casse-brique={`plinth-${index}`} data-casse-shape="rounded" aria-hidden="true" className={`absolute bottom-[5%] left-[-6%] h-[7%] w-[112%] rounded-t-lg border-x-2 border-t-5 border-nuit-cream bg-[linear-gradient(180deg,#354ca6,#182878)] shadow-[0_0_16px_#ffc954] transition-all duration-500 ${brokenBricks.has(`plinth-${index}`) ? 'scale-75 opacity-0' : ''}`} />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute left-1/2 top-[25%] z-30 box-border flex h-[9%] w-[76%] -translate-x-1/2 flex-col items-center px-2 pt-2 lg:top-[33%] lg:h-[27%] lg:w-[23%]">
        <div
          aria-hidden="true"
          className={`absolute inset-0 rounded-[50%_50%_12px_12px] border-2 border-nuit-yellow/90 bg-[#071b66]/90 shadow-[inset_0_0_20px_#225bea,0_0_22px_#ffda47] transition-all duration-500 lg:rounded-[45%_45%_14px_14px] ${brokenBricks.has('gallery') ? 'scale-75 opacity-0' : ''}`}
        />
        <Link
          to="/jeux"
          inert={casseSiteActive}
          data-casse-brique="laser"
          data-casse-shape="rounded"
          data-pingu-interact=""
          data-pingu-surface="top"
          className={`pointer-events-auto absolute bottom-full left-1/2 z-10 box-border flex h-14 w-[62%] min-w-32 -translate-x-1/2 -translate-y-26 items-center justify-center gap-2 whitespace-nowrap border-2 border-nuit-yellow bg-[linear-gradient(180deg,#244ba8,#10256e_75%)] px-4 pt-4 font-display text-sm font-black text-nuit-cream no-underline shadow-[inset_0_4px_14px_#70a6ff70,0_0_15px_#ffda4780] [border-radius:50%_50%_0_0_/_100%_100%_0_0] transition-all hover:border-nuit-cream hover:brightness-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white lg:h-20 lg:w-[68%] lg:text-[clamp(1rem,1.3vw,1.35rem)] ${brokenBricks.has('laser') ? 'pointer-events-none scale-50 opacity-0' : ''}`}
        >
          <span aria-hidden="true">✧</span> Jeu laser <span aria-hidden="true">↗</span>
        </Link>
        <div data-museum-gallery="" data-pingu-surface="top" data-casse-brique="gallery" data-casse-shape="rounded" className={`relative flex min-h-0 w-full flex-1 items-center justify-center rounded-b-xl text-center transition-all duration-500 ${brokenBricks.has('gallery') ? 'scale-75 opacity-0' : ''}`}>
          <h1 className="m-0 font-display text-[clamp(1.25rem,2.2vw,2.4rem)] font-black leading-[1.05] text-white uppercase drop-shadow-[0_0_16px_#83a8ff]">Le mur<br />des époques</h1>
        </div>
      </div>

      <div data-casse-brique="orb-base" data-casse-shape="rounded" aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-[79%] z-7 hidden h-[12%] w-[17%] -translate-x-1/2 rounded-[50%] border-2 border-nuit-yellow/80 bg-[#102c86]/75 shadow-[0_0_24px_#ffda47,inset_0_0_25px_#204bec] transition-all lg:block ${brokenBricks.has('orb-base') ? 'scale-50 opacity-0' : ''}`} />
      <div data-casse-brique="orb-stand" data-casse-shape="rounded" data-pingu-surface="top" aria-hidden="true" className={`pointer-events-none absolute left-1/2 top-[74%] z-8 hidden h-[6%] w-[9%] -translate-x-1/2 rounded-t-full border-t-4 border-nuit-cream bg-[#214bc1] shadow-[0_0_25px_#49dfff] transition-all lg:block ${brokenBricks.has('orb-stand') ? 'scale-50 opacity-0' : ''}`} />
      <div className={`museum-orb group pointer-events-none absolute left-1/2 top-[13%] z-31 aspect-square h-[4%] -translate-x-1/2 lg:top-[63%] lg:z-9 lg:h-[12%] ${casseSiteActive ? 'invisible' : ''}`}>
        <span aria-hidden="true" className={`absolute inset-0 rounded-full border-2 border-cyan-100 shadow-[0_0_28px_#5ceaff,inset_0_0_20px_#edffff] transition-[transform,box-shadow,filter] duration-300 group-hover:scale-125 group-hover:brightness-150 group-hover:shadow-[0_0_48px_#fff1a1,inset_0_0_24px_#fff] group-focus-within:scale-125 group-focus-within:shadow-[0_0_48px_#fff1a1,inset_0_0_24px_#fff] ${hyperArmed ? 'hyper-ball' : 'bg-[radial-gradient(circle_at_35%_30%,#d1ffff,#55c9ff_25%,#2444e8_62%,#122778)]'}`} />
        <button type="button" data-casse-orb="" data-pingu-interact="" onClick={startCasseSite} aria-label={hyperArmed ? 'Lancer le casse-site en hyper mode' : 'Lancer le casse-site avec la boule lumineuse'} title={hyperArmed ? 'Hyper mode prêt : cliquer sur la boule' : 'Cliquer sur la boule pour lancer le casse-site'} style={{ clipPath: 'circle(50%)' }} className="pointer-events-auto absolute inset-0 cursor-pointer rounded-full border-0 bg-transparent p-0 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white" />
      </div>

      <div data-pingu-floor="" data-pingu-surface="top" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[2%] z-8 h-1 border-t border-nuit-cream/70 bg-nuit-yellow/80 shadow-[0_0_14px_#ffda47]" />
      {isPinguPlaying && !casseSiteActive && <PinguGame mapRef={mapRef} positionRef={pinguPositionRef} jumpHeightRatio={0.45} foreground onExit={() => setPinguPlaying(false)} />}
      {casseSiteActive && <CasseSite key={gameRun} mapRef={mapRef} backgroundRef={backgroundRef} onBreak={breakBrick} onQuit={quitCasseSite} onRestart={restartCasseSite} ballSpeed={390 + clears * 45} score={score} hyperMode={hyperMode} />}
    </section>
  );
}
