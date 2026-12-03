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
        <span className="font-sans text-[clamp(0.55rem,0.8vw,0.7rem)] tracking-[0.42em] text-nuit-cream/70 uppercase">✦ &nbsp; Plan des inventions &nbsp; ✦</span>
        <span className="font-[Georgia,serif] text-[clamp(1rem,1.8vw,1.7rem)] italic text-nuit-white/75">Les futurs que l’on invente</span>
      </div>

      <span aria-hidden="true" className="pointer-events-none absolute top-[13%] left-[8%] z-1 hidden font-sans text-[0.6rem] tracking-[0.2em] text-nuit-cream/55 uppercase md:block">4 salles à parcourir</span>
      <span aria-hidden="true" className="pointer-events-none absolute top-[13%] right-[8%] z-1 hidden font-sans text-[0.6rem] tracking-[0.2em] text-nuit-cream/55 uppercase md:block">16 inventions imaginaires</span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[27%] z-1 text-center font-sans text-[0.55rem] tracking-[0.18em] text-nuit-cream/55 uppercase md:hidden">2026 — 2046 · 4 salles · 16 inventions</span>

      {[
        { position: "top-[43%] left-[26%]", number: "01", years: "2026 — 2031" },
        { position: "top-[57%] left-[15%]", number: "02", years: "2031 — 2036" },
        { position: "top-[43%] left-[74%]", number: "03", years: "2036 — 2041" },
        { position: "top-[57%] left-[85%]", number: "04", years: "2041 — 2046" },
      ].map(({ position, number, years }) => (
        <div key={number} aria-hidden="true" className={`pointer-events-none absolute z-1 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 text-center ${position}`}>
          <span className="font-sans text-[clamp(0.45rem,0.7vw,0.6rem)] tracking-[0.18em] text-nuit-cyan uppercase">Salle {number}</span>
          <span className="whitespace-nowrap font-[Georgia,serif] text-[clamp(0.5rem,1.15vw,0.9rem)] text-nuit-white">{years}</span>
        </div>
      ))}

      <div className="pointer-events-none absolute top-[86%] left-1/2 z-1 flex -translate-x-1/2 flex-col items-center gap-1 text-center">
        <span className="h-1.5 w-1.5 rotate-45 bg-nuit-yellow shadow-[0_0_14px_rgba(255,218,61,0.75)]" />
        <span className="whitespace-nowrap font-sans text-[0.52rem] tracking-[0.24em] text-nuit-cyan/75 uppercase">Entrée du musée</span>
        <span className="whitespace-nowrap font-sans text-[0.62rem] tracking-[0.32em] text-nuit-cream/80 uppercase">Vous êtes ici</span>
      </div>

      <Link to="/jeux" className="absolute top-[86%] left-[80%] z-1 box-border flex w-[clamp(7rem,15vw,12rem)] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-full border border-nuit-cyan/70 bg-nuit-night/70 px-2 py-2 text-center text-nuit-white shadow-[0_0_24px_rgba(32,182,196,0.12)] transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nuit-yellow sm:left-[85%]">
        <span className="font-sans text-[0.48rem] tracking-[0.18em] text-nuit-cyan uppercase">Salle annexe</span>
        <span className="font-[Georgia,serif] text-[clamp(0.7rem,1.1vw,0.9rem)]">Jeu laser ↗</span>
      </Link>

      <div
        data-museum-gallery=""
        data-pingu-surface="both"
        className="absolute top-1/2 left-1/2 z-10 box-border flex aspect-square h-[min(27.5vw,60%)] w-auto -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-2 border-[3px] border-nuit-cream/90 bg-[radial-gradient(circle_at_50%_26%,rgba(32,182,196,0.3),rgba(0,27,42,0.92)_72%)] p-2 text-center font-sans text-nuit-white shadow-[inset_0_0_75px_rgba(0,12,24,0.55),0_20px_65px_rgba(0,10,20,0.45),0_0_30px_rgba(255,218,61,0.12)] sm:gap-3 sm:p-3"
      >
        <span aria-hidden="true" className="hidden font-[Georgia,serif] text-[clamp(1.4rem,2.6vw,2.5rem)] leading-none text-nuit-yellow/85 sm:block">✦</span>
        <span className="max-w-[90%] font-[Georgia,serif] text-[clamp(1rem,3vw,2.6rem)] leading-[1.05] tracking-[-0.03em] text-nuit-white drop-shadow-[0_0_18px_rgba(255,241,161,0.18)]">
          Le mur<br />des époques
        </span>
        <small className="text-[clamp(0.5rem,0.85vw,0.72rem)] tracking-[0.16em] text-nuit-cream uppercase">Choisissez une salle</small>
        <span className="absolute inset-x-1 bottom-[8%] hidden text-[clamp(0.45rem,0.72vw,0.6rem)] tracking-[0.22em] text-nuit-cyan/80 uppercase sm:block">2026 — 2046 · Inventions imaginaires</span>
      </div>
      {isPinguPlaying && (
        <PinguGame mapRef={mapRef} onExit={() => setPinguPlaying(false)} />
      )}
    </section>
  );
}
