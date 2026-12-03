// Le dessin du musée peut être remplacé sans toucher au lien de navigation.
export default function MuseumMapArtwork() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1000 650"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="museum-wall-light" x2="1" y2="1">
          <stop stopColor="var(--color-nuit-yellow)" stopOpacity=".2" />
          <stop offset="1" stopColor="var(--color-nuit-cyan)" stopOpacity=".28" />
        </linearGradient>
      </defs>

      <g className="fill-none stroke-nuit-cream/80 stroke-[5px] [stroke-linejoin:round]">
        <rect x="60" y="35" width="880" height="570" rx="26" />
        <rect x="75" y="50" width="850" height="540" rx="15" className="stroke-nuit-cream/35 stroke-2" />

        <rect x="100" y="180" width="200" height="290" />
        <rect x="700" y="180" width="200" height="290" />
        <rect x="400" y="60" width="200" height="65" />
        <rect x="400" y="525" width="200" height="65" />

        <rect
          x="300"
          y="125"
          width="400"
          height="400"
          fill="url(#museum-wall-light)"
          className="stroke-nuit-yellow stroke-[7px]"
        />
        <rect x="315" y="140" width="370" height="370" className="stroke-nuit-cream/60 stroke-2" />
      </g>

      <circle cx="500" cy="548" r="5" className="fill-nuit-cyan" />
      <text
        x="500"
        y="574"
        textAnchor="middle"
        className="fill-nuit-white font-sans text-[14px] tracking-[2px]"
      >
        VOUS ÊTES ICI
      </text>
    </svg>
  );
}
