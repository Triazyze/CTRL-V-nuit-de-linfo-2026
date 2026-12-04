import { Children, isValidElement, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import type { PinguControls } from './Layout';
import PinguGame from './game-pinguin/PinguinGame';

export const infoLinkClass = 'font-semibold text-nuit-yellow underline decoration-nuit-yellow/55 underline-offset-4 transition-colors hover:text-nuit-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nuit-yellow';

type InfoPanelProps = { title: string; children: ReactNode };

export function InfoPanel({ title, children }: InfoPanelProps) {
  return (
    <section className="relative rounded-2xl border border-nuit-cream/35 bg-nuit-night/85 p-4 shadow-xl backdrop-blur-md break-words sm:p-7">
      <span aria-hidden="true" className="absolute top-0 left-5 h-1 w-16 rounded-b-full bg-nuit-yellow shadow-lg" />
      <h2 className="m-0 mb-2 font-display text-lg font-bold tracking-wide text-nuit-cream sm:mb-4 sm:text-2xl">{title}</h2>
      <div className="space-y-3 text-sm leading-5 text-nuit-white/90 sm:text-base sm:leading-6 [&_p]:m-0">{children}</div>
    </section>
  );
}

export default function InfoPage({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  const pageRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { isPinguPlaying, setPinguPlaying, pinguPositionRef } = useOutletContext<PinguControls>();
  const panels = Children.toArray(children).filter((child): child is ReactElement<InfoPanelProps> => isValidElement(child));
  const currentIndex = Math.min(activeIndex, panels.length - 1);

  return (
    <div ref={pageRef} className="relative isolate flex flex-1 flex-col overflow-visible bg-nuit-night text-nuit-white md:min-h-0 md:overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_13%,rgba(85,203,214,.18),transparent_30%),radial-gradient(circle_at_86%_22%,rgba(255,218,71,.12),transparent_28%),linear-gradient(145deg,#142c73,#0b1747_65%,#080f31)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-20 bg-[linear-gradient(90deg,transparent_49.7%,#ffda47_50%,transparent_50.3%)] bg-size-[120px_120px]" />

      <div className="relative mx-auto flex w-full max-w-5xl box-border flex-col gap-3 px-4 py-3 sm:gap-4 sm:px-8 sm:py-4 md:h-full md:min-h-0">
        <header className="relative box-border flex h-30 shrink-0 flex-col items-center justify-center overflow-hidden rounded-t-[45%_45%_0_0] border-x-2 border-t-2 border-nuit-yellow/80 bg-[radial-gradient(circle_at_50%_0%,rgba(85,203,214,.25),transparent_65%),linear-gradient(180deg,rgba(37,71,157,.9),rgba(14,32,89,.94))] px-4 pb-12 text-center shadow-[0_0_30px_rgba(255,218,71,.16),inset_0_0_35px_rgba(85,203,214,.12)] sm:h-40 sm:pb-8">
          <span aria-hidden="true" className="hidden text-xl leading-none text-nuit-yellow sm:block">✦</span>
          <span className="font-display text-xs font-bold tracking-widest text-nuit-cyan uppercase">{label}</span>
          <h1 className="m-0 mt-1 max-w-2xl font-display text-2xl font-black leading-tight text-nuit-white uppercase drop-shadow-[0_0_18px_#55cbd6] sm:text-4xl">{title}</h1>
          <Link to="/" data-pingu-interact="" className="absolute right-4 bottom-4 z-10 rounded-full border border-nuit-yellow/65 bg-nuit-night/80 px-3 py-1 text-xs font-bold text-nuit-cream no-underline transition-colors hover:bg-nuit-yellow hover:text-nuit-night focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-6">← Retour au musée</Link>
          <span data-pingu-floor="" data-pingu-surface="top" aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-2 border-t-2 border-nuit-cream bg-nuit-yellow shadow-[0_0_18px_#ffda47]" />
        </header>

        <label className="block shrink-0 text-sm font-bold text-nuit-cream md:hidden">
          Rubrique
          <select
            className="mt-1 block w-full rounded-lg border border-nuit-yellow/70 bg-nuit-night px-3 py-2 text-sm text-nuit-white focus-visible:outline-2 focus-visible:outline-nuit-yellow"
            value={currentIndex}
            onChange={(event) => setActiveIndex(Number(event.target.value))}
          >
            {panels.map((panel, index) => <option key={panel.props.title} value={index}>{panel.props.title}</option>)}
          </select>
        </label>

        <div className="grid gap-4 md:min-h-0 md:flex-1 md:grid-cols-4">
          <nav aria-label={`Rubriques de ${title}`} className="hidden min-h-0 flex-col gap-2 rounded-2xl border border-nuit-cyan/35 bg-nuit-night/65 p-3 md:col-span-1 md:flex">
            {panels.map((panel, index) => (
              <button
                key={panel.props.title}
                type="button"
                aria-current={currentIndex === index ? 'true' : undefined}
                onClick={() => setActiveIndex(index)}
                className={`cursor-pointer rounded-lg border px-3 py-3 text-left font-display text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nuit-yellow ${currentIndex === index ? 'border-nuit-yellow bg-nuit-yellow text-nuit-night' : 'border-nuit-cyan/25 bg-nuit-blue/20 text-nuit-white hover:border-nuit-cream hover:text-nuit-cream'}`}
              >
                {panel.props.title}
              </button>
            ))}
          </nav>
          <article aria-label={panels[currentIndex]?.props.title} className="rounded-2xl md:col-span-3 md:min-h-0 md:overflow-y-auto">
            {panels[currentIndex]}
          </article>
        </div>
      </div>

      {isPinguPlaying && <PinguGame mapRef={pageRef} positionRef={pinguPositionRef} foreground onExit={() => setPinguPlaying(false)} />}
    </div>
  );
}
