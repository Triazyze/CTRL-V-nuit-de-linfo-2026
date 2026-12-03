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
      className="relative isolate flex min-h-28 flex-1 items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_48%,rgba(255,218,61,0.08),transparent_32%),radial-gradient(ellipse_at_50%_75%,rgba(32,182,196,0.18),transparent_50%),linear-gradient(145deg,rgba(0,19,29,0.35),rgba(7,109,169,0.12))]"
      aria-label="Plan du musée"
    >
      <MuseumMapArtwork />

      <h1 className="pointer-events-none absolute inset-x-8 top-[9%] z-1 m-0 text-center font-[Georgia,serif] text-[clamp(1.15rem,2.4vw,2.5rem)] font-normal leading-tight text-nuit-cream drop-shadow-[0_2px_18px_rgba(255,218,61,0.16)]">
        Découvrez quatre inventions à travers les époques
      </h1>

      <div className="pointer-events-none absolute top-[87%] left-1/2 z-1 flex -translate-x-1/2 flex-col items-center gap-1 text-center">
        <span className="h-2 w-2 rotate-45 bg-nuit-yellow shadow-[0_0_14px_rgba(255,218,61,0.75)]" />
        <span className="whitespace-nowrap font-[Georgia,serif] text-[clamp(0.8rem,1.3vw,1.15rem)] text-nuit-cream">Entrée · Vous êtes ici</span>
      </div>

      <Link to="/jeux" className="absolute top-[87%] left-[82%] z-1 box-border flex min-h-10 w-[clamp(6.5rem,15vw,12rem)] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-2 rounded-full border border-nuit-cyan/65 bg-nuit-night/75 px-2 py-1 text-center font-[Georgia,serif] text-[clamp(0.8rem,1.2vw,1.1rem)] text-nuit-white shadow-[0_0_24px_rgba(32,182,196,0.12)] transition-colors hover:border-nuit-yellow hover:text-nuit-yellow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nuit-yellow sm:left-[85%]">
        Jeu laser <span aria-hidden="true" className="text-nuit-cyan">↗</span>
      </Link>

      <div
        data-museum-gallery=""
        data-pingu-surface="both"
        className="absolute top-1/2 left-1/2 z-10 box-border flex aspect-square h-[min(27.5vw,60%)] w-auto -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-3 border-[3px] border-nuit-cream/90 bg-[radial-gradient(circle_at_50%_22%,rgba(255,218,61,0.13),transparent_38%),linear-gradient(160deg,rgba(4,69,82,0.98),rgba(0,22,37,0.98))] p-2 text-center font-sans text-nuit-white shadow-[inset_0_0_65px_rgba(0,12,24,0.58),0_20px_65px_rgba(0,10,20,0.45),0_0_35px_rgba(255,218,61,0.1)] sm:p-3"
      >
        <span aria-hidden="true" className="hidden font-[Georgia,serif] text-[clamp(1.4rem,2.6vw,2.5rem)] leading-none text-nuit-yellow/85 sm:block">✦</span>
        <span className="max-w-[90%] font-[Georgia,serif] text-[clamp(1.05rem,3vw,2.8rem)] leading-[1.1] tracking-[-0.03em] text-nuit-white drop-shadow-[0_0_18px_rgba(255,241,161,0.18)]">
          Le mur<br />des époques
        </span>
        <span className="font-[Georgia,serif] text-[clamp(0.65rem,1.15vw,1.1rem)] italic text-nuit-cream">Choisissez votre époque</span>
      </div>
      {isPinguPlaying && (
        <PinguGame mapRef={mapRef} onExit={() => setPinguPlaying(false)} />
      )}
    </section>
  );
}
