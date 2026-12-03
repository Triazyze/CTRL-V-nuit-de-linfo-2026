import { useRef } from "react";
import { Link, useOutletContext } from "react-router-dom";
import type { PinguControls } from "../Layout";
import PinguGame from "../game-pinguin/PinguinGame";
import MuseumMapArtwork from "./MuseumMapArtwork";

export default function MuseumMap() {
  const mapRef = useRef<HTMLElement>(null);
  const { isPinguPlaying, setPinguPlaying } = useOutletContext<PinguControls>();

  return (
    <section
      ref={mapRef}
      className="relative isolate flex min-h-28 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_43%,rgba(32,182,196,0.16),transparent_44%),radial-gradient(ellipse_at_14%_74%,rgba(7,109,169,0.18),transparent_35%)]"
      aria-label="Plan du musée"
    >
      <MuseumMapArtwork />

      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[11%] z-1 flex flex-col items-center gap-1 text-center">
        <span className="font-sans text-[clamp(0.55rem,0.8vw,0.7rem)] tracking-[0.42em] text-nuit-cream/70 uppercase">✦ &nbsp; Plan du musée &nbsp; ✦</span>
        <span className="font-[Georgia,serif] text-[clamp(1rem,1.8vw,1.7rem)] italic text-nuit-white/75">Les souvenirs du futur</span>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute top-[43%] left-[26%] z-1 hidden -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center md:flex">
        <span className="font-sans text-[0.65rem] tracking-[0.32em] text-nuit-cream/70 uppercase">Aile des présents</span>
        <span className="font-[Georgia,serif] text-base italic text-nuit-white/65">Ce qui est</span>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute top-[43%] right-[26%] z-1 hidden translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center md:flex">
        <span className="font-sans text-[0.65rem] tracking-[0.32em] text-nuit-cream/70 uppercase">Aile des possibilitées</span>
        <span className="font-[Georgia,serif] text-base italic text-nuit-white/65">Ce qui s’efface</span>
      </div>

      <div aria-hidden="true" className="pointer-events-none absolute bottom-[10%] left-1/2 z-1 flex -translate-x-1/2 flex-col items-center gap-2 text-center">
        <span className="h-1.5 w-1.5 rotate-45 bg-nuit-yellow shadow-[0_0_14px_rgba(255,218,61,0.75)]" />
        <span className="whitespace-nowrap font-sans text-[0.62rem] tracking-[0.32em] text-nuit-cream/80 uppercase">Vous êtes ici</span>
      </div>

      <Link
        data-museum-gallery=""
        data-pingu-surface="both"
        className="group absolute top-1/2 left-1/2 z-10 box-border flex aspect-square h-[min(27.5vw,60%)] w-auto -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-2 border-[3px] border-nuit-cream/90 bg-[radial-gradient(circle_at_50%_26%,rgba(32,182,196,0.3),rgba(0,27,42,0.92)_72%)] p-2 text-center font-sans text-nuit-white no-underline shadow-[inset_0_0_75px_rgba(0,12,24,0.55),0_20px_65px_rgba(0,10,20,0.45),0_0_30px_rgba(255,218,61,0.12)] transition-[border-color,box-shadow,background-color] duration-300 hover:border-nuit-yellow hover:shadow-[inset_0_0_75px_rgba(0,12,24,0.4),0_20px_65px_rgba(0,10,20,0.45),0_0_42px_rgba(255,218,61,0.28)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white motion-reduce:transition-none sm:gap-3 sm:p-3"
        to="/2026-2031"
      >
        <span aria-hidden="true" className="hidden font-[Georgia,serif] text-[clamp(1.4rem,2.6vw,2.5rem)] leading-none text-nuit-yellow/85 sm:block">✦</span>
        <span className="max-w-[90%] font-[Georgia,serif] text-[clamp(1rem,3vw,2.6rem)] leading-[1.05] tracking-[-0.03em] text-nuit-white drop-shadow-[0_0_18px_rgba(255,241,161,0.18)]">
          Le mur<br />des époques
        </span>
        <small className="flex items-center gap-1.5 text-[clamp(0.55rem,1vw,0.8rem)] tracking-[0.24em] text-nuit-cream uppercase transition-colors group-hover:text-nuit-yellow">
          Entrer
          <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5 stroke-current stroke-[1.5px]" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 13 13 3M6 3h7v7" />
          </svg>
        </small>
        <span className="absolute inset-x-1 bottom-[8%] hidden text-[clamp(0.45rem,0.72vw,0.6rem)] tracking-[0.3em] text-nuit-cyan/80 uppercase sm:block">2026 — 2046</span>
      </Link>
      {isPinguPlaying && (
        <PinguGame mapRef={mapRef} onExit={() => setPinguPlaying(false)} />
      )}
    </section>
  );
}
