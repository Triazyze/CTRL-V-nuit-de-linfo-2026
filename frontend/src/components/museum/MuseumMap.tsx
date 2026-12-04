import { useCallback, useRef, useState, type CSSProperties } from "react";
import { Link, useOutletContext } from "react-router-dom";
import type { PinguControls } from "../Layout";
import { useCoffeeNavigate } from "../coffee/useCoffeeNavigate";
import PinguGame from "../game-pinguin/PinguinGame";
import MuseumMapArtwork from "./MuseumMapArtwork";
import DraggableShakingImage from "../../pages/BugDraggableImage";
import CasseSite from "./CasseSite";

const galleries = [
  { number: "01", years: "2026 – 2031", path: "/2026-2031", color: "#b59aff", glow: "rgba(124,92,255,.65)", position: "0%" },
  { number: "02", years: "2031 – 2036", path: "/2031-2036", color: "#f2c200", glow: "rgba(242,194,0,.65)", position: "33.333%" },
  { number: "03", years: "2036 – 2041", path: "/2036-2041", color: "#ffb469", glow: "rgba(232,113,29,.65)", position: "66.667%" },
  { number: "04", years: "2041 – 2046", path: "/2041-2046", color: "#55eaff", glow: "rgba(0,229,255,.65)", position: "100%" },
] as const;

export default function MuseumMap() {
  const mapRef = useRef<HTMLElement>(null);
  const { isPinguPlaying, setPinguPlaying, pinguPositionRef } = useOutletContext<PinguControls>();
  const [casseSiteActive, setCasseSiteActive] = useState(false);
  const [brokenBricks, setBrokenBricks] = useState<Set<string>>(() => new Set());
  const [gameRun, setGameRun] = useState(0);
  const resumePinguRef = useRef(false);
  // Entrer dans une galerie passe par une pause café (machine Litha), puis la galerie s'affiche.
  const openGallery = useCoffeeNavigate();

  const breakBrick = useCallback((id: string) => {
    setBrokenBricks((previous) => new Set(previous).add(id));
  }, []);
  const quitCasseSite = useCallback(() => {
    setCasseSiteActive(false);
    setBrokenBricks(new Set());
    if (resumePinguRef.current) setPinguPlaying(true);
  }, [setPinguPlaying]);
  const restartCasseSite = useCallback(() => {
    setBrokenBricks(new Set());
    setGameRun((run) => run + 1);
  }, []);

  function startCasseSite() {
    resumePinguRef.current = isPinguPlaying;
    setPinguPlaying(false);
    setBrokenBricks(new Set());
    setCasseSiteActive(true);
  }

  return (
    <section
      ref={mapRef}
      className="relative isolate min-h-175 flex-1 overflow-hidden bg-[#101f67] lg:min-h-147.5"
      aria-label="Plan du musée des inventions du futur"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[url('/museum-hall-2026.png')] bg-cover bg-center" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(6,15,68,.08)_0%,transparent_46%,rgba(7,15,69,.25)_100%)]" />
      <MuseumMapArtwork />

      {/* Première statue à gauche (déplaçable) */}
      <div className="absolute left-[6%] bottom-[12%] z-20" style={{ transform: 'translateX(-195px) translateY(-50px) scale(1.2)' }}>
        <DraggableShakingImage src="/Bug/statue.png" alt="Statue mystérieuse" />
      </div>

      {/* Deuxième statue à droite (statique, en dur, inversée) */}
      <div className="absolute right-[6%] bottom-[12%] z-20" style={{ transform: 'scaleX(-1) translateX(-180px) translateY(-66px) scale(1.2)'}}>
        <img 
          src="/Bug/statue.png" 
          alt="Statue fixe" 
          className="w-64 rounded shadow-lg select-none pointer-events-none" 
        />
      </div>

      <p className="pointer-events-none absolute inset-x-4 top-[8%] z-10 m-0 text-center font-display text-xl font-black tracking-[.04em] text-nuit-cream drop-shadow-[0_0_16px_#ffcc6a] lg:hidden">
        4 inventions · 4 époques
      </p>

      <div inert={casseSiteActive} className="absolute inset-x-[5%] top-[35%] z-10 grid h-[47%] grid-cols-2 gap-x-4 gap-y-7 lg:inset-x-[7%] lg:top-[28%] lg:h-[43%] lg:grid-cols-[1fr_1fr_1.42fr_1fr_1fr] lg:gap-x-[2.4%] lg:gap-y-0">
        {galleries.map((gallery, index) => (
          <div key={gallery.path} className={`relative min-h-0 ${index === 2 ? "lg:col-start-4" : ""}`}>
            <Link
              to={gallery.path}
              onClick={(event) => openGallery(event, gallery.path)}
              data-pingu-interact=""
              data-pingu-surface="top"
              data-casse-brique={`card-${index}`}
              aria-label={`Entrer dans la galerie ${gallery.years}`}
              className={`group relative box-border flex h-[88%] w-full flex-col items-center overflow-hidden rounded-t-[22%_11%] rounded-b-md border-3 bg-[#102e80] text-center no-underline shadow-[0_0_0_3px_#1c347e,inset_0_0_16px_#fff4ad,0_0_20px_var(--gallery-glow)] transition-all duration-300 hover:brightness-125 hover:shadow-[0_0_0_3px_#1c347e,inset_0_0_24px_#fff4ad,0_0_35px_var(--gallery-glow)] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-nuit-white ${brokenBricks.has(`card-${index}`) ? 'pointer-events-none scale-75 opacity-0' : ''}`}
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
            <span data-pingu-surface="top" data-casse-brique={`plinth-${index}`} aria-hidden="true" className={`absolute bottom-[5%] left-[-6%] h-[7%] w-[112%] rounded-t-lg border-x-2 border-t-5 border-nuit-cream bg-[linear-gradient(180deg,#354ca6,#182878)] shadow-[0_0_16px_#ffc954] transition-all duration-500 ${brokenBricks.has(`plinth-${index}`) ? 'scale-75 opacity-0' : ''}`} />
          </div>
        ))}
      </div>

      <div data-museum-gallery="" data-pingu-surface="top" data-casse-brique="gallery" className={`pointer-events-none absolute left-1/2 top-[18%] z-30 box-border flex h-[15%] w-[76%] -translate-x-1/2 flex-col items-center justify-center rounded-[50%_50%_12px_12px] border-2 border-nuit-yellow/90 bg-[#071b66]/90 px-2 text-center shadow-[inset_0_0_20px_#225bea,0_0_22px_#ffda47] transition-all duration-500 lg:top-[33%] lg:h-[27%] lg:w-[23%] lg:rounded-[45%_45%_14px_14px] ${brokenBricks.has('gallery') ? 'scale-75 opacity-0' : ''}`}>
        <span aria-hidden="true" className="font-display text-xl leading-none text-nuit-yellow drop-shadow-[0_0_12px_#ffda47]">✦</span>
        <h1 className="m-0 mt-1 font-display text-[clamp(1.3rem,2.4vw,2.7rem)] font-black leading-[1.05] text-white uppercase drop-shadow-[0_0_16px_#83a8ff]">Le mur<br />des époques</h1>
        <span aria-hidden="true" className="mt-2 h-px w-3/4 bg-gradient-to-r from-transparent via-nuit-yellow to-transparent shadow-[0_0_10px_#ffda47]" />
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[79%] z-7 hidden h-[12%] w-[17%] -translate-x-1/2 rounded-[50%] border-2 border-nuit-yellow/80 bg-[#102c86]/75 shadow-[0_0_24px_#ffda47,inset_0_0_25px_#204bec] lg:block" />
      <div data-pingu-surface="top" aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[74%] z-8 hidden h-[6%] w-[9%] -translate-x-1/2 rounded-t-full border-t-4 border-nuit-cream bg-[#214bc1] shadow-[0_0_25px_#49dfff] lg:block" />
      <div data-casse-brique="orb" aria-hidden="true" className={`museum-orb pointer-events-none absolute left-1/2 top-[63%] z-9 hidden aspect-square h-[12%] -translate-x-1/2 rounded-full border-2 border-cyan-100 bg-[radial-gradient(circle_at_35%_30%,#d1ffff,#55c9ff_25%,#2444e8_62%,#122778)] shadow-[0_0_28px_#5ceaff,inset_0_0_20px_#edffff] transition-all duration-500 lg:block ${brokenBricks.has('orb') ? 'scale-75 opacity-0' : ''}`} />

      {!casseSiteActive && (
        <button type="button" onClick={startCasseSite} className="absolute bottom-[5%] left-[4%] z-10 flex h-14 w-32 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-nuit-cyan bg-nuit-night/95 px-2 font-display text-sm font-black text-nuit-cream shadow-[0_0_20px_#55cbd6,inset_0_0_14px_#2857b0] transition-colors hover:bg-nuit-blue focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white lg:bottom-[11%] lg:left-[5%] lg:w-auto lg:min-w-[17%] lg:text-lg">
          ✧ Casse-site
        </button>
      )}

      <Link to="/jeux" inert={casseSiteActive} data-pingu-interact="" data-pingu-surface="top" className="absolute right-[4%] bottom-[5%] z-10 box-border flex h-14 min-w-40 items-center justify-center gap-3 rounded-xl border-2 border-nuit-yellow bg-[#0b236b]/95 px-5 font-display text-base font-black text-nuit-cream no-underline shadow-[0_0_20px_#ffda47,inset_0_0_14px_#3567d7] transition-[filter] hover:brightness-125 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white lg:right-[5%] lg:bottom-[11%] lg:h-[10%] lg:min-w-[17%] lg:text-[clamp(1rem,1.5vw,1.5rem)]">
        <span aria-hidden="true">✧</span> Jeu laser <span aria-hidden="true">↗</span>
      </Link>

      <div data-pingu-floor="" data-pingu-surface="top" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[2%] z-8 h-1 border-t border-nuit-cream/70 bg-nuit-yellow/80 shadow-[0_0_14px_#ffda47]" />
      {isPinguPlaying && !casseSiteActive && <PinguGame mapRef={mapRef} positionRef={pinguPositionRef} jumpHeightRatio={0.45} foreground onExit={() => setPinguPlaying(false)} />}
      {casseSiteActive && <CasseSite key={gameRun} mapRef={mapRef} onBreak={breakBrick} onQuit={quitCasseSite} onRestart={restartCasseSite} />}
    </section>
  );
}
