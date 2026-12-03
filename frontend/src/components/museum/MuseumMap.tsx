import { Link } from "react-router-dom";

export default function MuseumMap() {
  return (
    <div className="relative min-h-screen overflow-hidden px-4 py-10 font-serif text-nuit-white sm:px-8 lg:px-16 lg:py-16">
      <div
        className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-nuit-cyan/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-20 top-0 h-80 w-80 rounded-full bg-nuit-yellow/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-nuit-cream/10 blur-3xl"
        aria-hidden="true"
      />

      <header className="relative mx-auto mb-8 max-w-3xl text-center lg:mb-10">
        <h1 className="m-0 mt-4 text-balance text-4xl text-nuit-cream leading-tight font-normal sm:text-5xl lg:text-7xl">
          Musée des réussites de l'humanité
        </h1>
        <p className="mx-auto mt-5 mb-0 max-w-xl text-base leading-relaxed text-nuit-white/80 sm:text-lg">
          De 2006 à 2046 - quarante années d'innovations
        </p>
      </header>

      <section
        className="relative mx-auto max-w-6xl border border-nuit-cream/55 bg-nuit-night/55 p-3 shadow-2xl backdrop-blur-md sm:p-6"
        aria-label="Carte d’accueil du musée"
      >
        <div className="relative mt-2 aspect-1000/650 w-full">
          <svg
            className="block h-full w-full"
            viewBox="0 0 1000 650"
            role="img"
            aria-label="Plan imaginaire du musée : depuis le vestibule, une rotonde mène à la galerie des époques"
          >
            <defs>
              <radialGradient id="museum-floor-glow">
                <stop
                  offset="0"
                  stopColor="var(--color-nuit-cyan)"
                  stopOpacity=".22"
                />
                <stop
                  offset="1"
                  stopColor="var(--color-nuit-cyan)"
                  stopOpacity="0"
                />
              </radialGradient>
              <linearGradient id="museum-room-glow" x2="1" y2="1">
                <stop stopColor="var(--color-nuit-yellow)" stopOpacity=".28" />
                <stop
                  offset="1"
                  stopColor="var(--color-nuit-cyan)"
                  stopOpacity=".18"
                />
              </linearGradient>
            </defs>

            <ellipse
              cx="500"
              cy="320"
              rx="490"
              ry="310"
              fill="url(#museum-floor-glow)"
            />
            <g className="fill-none stroke-nuit-cream/80 stroke-5 [stroke-linecap:round] [stroke-linejoin:round]">
              <rect x="44" y="46" width="912" height="558" rx="30" />
              <rect
                x="60"
                y="62"
                width="880"
                height="526"
                rx="20"
                className="stroke-nuit-cream/30 stroke-2"
              />
              <path d="M355 80v190h-60V140H110v360h185V380h75" />
              <path d="M645 80v190h60V140h185v360H705V380h-75" />
              <path d="M365 465v75H250v48M635 465v75h115v48" />
              <path d="M430 80v48m140-48v48" />
              <path
                d="M385 128h230v145h-55m-120 0h-55V128"
                className="stroke-nuit-yellow stroke-7"
              />
              <circle cx="500" cy="372" r="97" />
              <circle
                cx="500"
                cy="372"
                r="82"
                className="stroke-nuit-cream/30 stroke-2"
              />
              <path d="M452 469v119m96-119v119" />
              <path d="M440 588h120" className="stroke-nuit-cyan stroke-3" />
            </g>
            <rect
              x="390"
              y="133"
              width="220"
              height="135"
              rx="8"
              fill="url(#museum-room-glow)"
            />
            <path
              d="M500 275v-30M500 467v88"
              className="fill-none stroke-nuit-cyan stroke-3 [stroke-dasharray:4_10]"
            />
            <g className="fill-none stroke-nuit-white/40 stroke-2">
              <circle cx="500" cy="372" r="44" />
              <path d="M500 316v112m-56-56h112m-95-39 78 78m0-78-78 78" />
              <circle cx="205" cy="320" r="55" />
              <circle cx="795" cy="320" r="55" />
              <path d="M205 245v150m-75-75h150M795 245v150m-75-75h150" />
              <circle cx="500" cy="540" r="10" />
            </g>
            <text
              x="500"
              y="380"
              textAnchor="middle"
              className="fill-nuit-white font-sans text-[13px] tracking-[3px]"
            >
            </text>
            <text
              x="500"
              y="575"
              textAnchor="middle"
              className="fill-nuit-white font-sans text-[13px] tracking-[3px]"
            >
            </text>
            <text
              x="500"
              y="625"
              textAnchor="middle"
              className="fill-nuit-cyan font-sans text-[13px] tracking-[3px]"
            >
              ✦ VOUS ÊTES ICI
            </text>
          </svg>

          <Link
            className="absolute top-[20.5%] left-[39%] hidden h-[19%] w-[22%] flex-col items-center justify-center gap-2 text-center font-sans text-[clamp(.55rem,1vw,.9rem)] leading-snug tracking-widest text-nuit-white uppercase no-underline transition hover:-translate-y-1 hover:drop-shadow-[0_0_12px_var(--color-nuit-yellow)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white sm:flex motion-reduce:transition-none"
            to="/epoques"
          >
            <span
              className="text-2xl leading-none text-nuit-yellow"
              aria-hidden="true"
            >
              ✧
            </span>
            <span>Galerie des époques</span>
            <small className="text-[.65em] tracking-normal text-nuit-cyan">
              Commencer la visite <span aria-hidden="true">↗</span>
            </small>
          </Link>
        </div>

        <div className="text-center sm:hidden">
          <Link
            className="inline-block border border-nuit-yellow px-4 py-3 font-sans text-xs leading-relaxed tracking-widest text-nuit-white uppercase no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-nuit-white"
            to="/epoques"
          >
            Entrer dans la galerie des époques <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
