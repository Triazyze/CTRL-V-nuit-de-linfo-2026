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
      className="relative isolate flex min-h-28 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_17%_25%,rgba(255,218,71,0.12),transparent_31%),linear-gradient(145deg,rgba(40,87,176,0.18),rgba(17,31,82,0.58))]"
      aria-label="Plan du musée"
    >
      <MuseumMapArtwork />

      <h1 className="pointer-events-none absolute inset-x-8 top-[9%] z-1 m-0 text-center font-display text-[clamp(1.2rem,2.6vw,2.6rem)] font-black leading-tight tracking-[-0.03em] text-nuit-yellow drop-shadow-[0_2px_18px_rgba(17,31,82,0.5)]">
        4 inventions · 4 époques
      </h1>

      <div className="pointer-events-none absolute top-[87%] left-1/2 z-1 flex -translate-x-1/2 flex-col items-center gap-1 text-center">
        <span className="h-2 w-2 rotate-45 bg-nuit-yellow shadow-[0_0_14px_rgba(255,218,61,0.75)]" />
        <span className="whitespace-nowrap font-sans text-[clamp(0.8rem,1.3vw,1.15rem)] font-bold text-nuit-white">Entrée · Vous êtes ici</span>
      </div>

      <Link to="/jeux" className="absolute top-[87%] left-[82%] z-1 box-border flex min-h-10 w-[clamp(6.5rem,15vw,12rem)] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-2 rounded-full border border-nuit-cyan/65 bg-nuit-night/75 px-2 py-1 text-center font-display text-[clamp(0.8rem,1.2vw,1.1rem)] font-bold text-nuit-white shadow-[0_0_24px_rgba(85,203,214,0.18)] transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nuit-yellow sm:left-[85%]">
        Jeu laser <span aria-hidden="true" className="text-nuit-cyan">↗</span>
      </Link>

      <div
        data-museum-gallery=""
        data-pingu-surface="both"
        className="absolute top-1/2 left-1/2 z-10 box-border flex aspect-square h-[min(27.5vw,60%)] w-auto -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-3 border-[3px] border-nuit-yellow bg-[radial-gradient(circle_at_50%_22%,rgba(255,218,71,0.17),transparent_40%),linear-gradient(160deg,rgba(42,91,178,0.98),rgba(17,31,82,0.98))] p-2 text-center text-nuit-white shadow-[inset_0_0_65px_rgba(10,25,76,0.4),0_20px_65px_rgba(9,20,65,0.45),0_0_35px_rgba(255,218,71,0.16)] sm:p-3"
      >
        <span aria-hidden="true" className="hidden font-display text-[clamp(1.4rem,2.6vw,2.5rem)] leading-none text-nuit-yellow sm:block">✦</span>
        <span className="max-w-[90%] font-display text-[clamp(1.05rem,3vw,2.8rem)] font-black leading-[1.1] tracking-[-0.03em] text-nuit-white uppercase drop-shadow-[0_0_18px_rgba(255,241,161,0.18)]">
          Le mur<br />des époques
        </span>
        <span className="font-sans text-[clamp(0.65rem,1.15vw,1.1rem)] font-medium text-nuit-cream">Choisissez votre époque</span>
      </div>
      {isPinguPlaying && (
        <PinguGame mapRef={mapRef} onExit={() => setPinguPlaying(false)} />
      )}
    </section>
  );
}
