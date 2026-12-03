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
      className="relative flex min-h-28 flex-1 items-center justify-center overflow-hidden"
      aria-label="Plan du musée"
    >
      <MuseumMapArtwork />

      <Link
        data-pingu-surface="bottom"
        className="absolute top-1/2 left-1/2 z-10 box-border flex aspect-square h-[min(27.5vw,60%)] w-auto -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-1 border-4 border-nuit-yellow bg-nuit-cyan/20 p-2 text-center font-sans text-nuit-white no-underline shadow-2xl ring-1 ring-inset ring-nuit-cream/60 backdrop-blur-sm transition-colors hover:bg-nuit-yellow/30 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white motion-reduce:transition-none sm:gap-3 sm:p-3"
        to="/epoques"
      >
        <span className="text-[clamp(.75rem,2.2vw,2rem)] leading-tight font-semibold tracking-wide uppercase">
          La galerie des époques
        </span>
        <small className="text-[clamp(.55rem,1vw,.8rem)] tracking-widest text-nuit-cream uppercase">
          Entrer <span aria-hidden="true">↗</span>
        </small>
      </Link>
      {isPinguPlaying && (
        <PinguGame mapRef={mapRef} onExit={() => setPinguPlaying(false)} />
      )}
    </section>
  );
}
