export default function MuseumMapArtwork({ brokenBricks }: { brokenBricks: Set<string> }) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 z-5 h-full w-full"
      viewBox="0 0 1600 650"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="walkway-fill" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#294cb5" stopOpacity="0.92" />
          <stop offset="1" stopColor="#101d61" stopOpacity="0.98" />
        </linearGradient>
        <linearGradient id="walkway-edge" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#fff2a1" />
          <stop offset="0.55" stopColor="#ffc84d" />
          <stop offset="1" stopColor="#fff2a1" />
        </linearGradient>
      </defs>
      <g className={`transition-opacity duration-300 ${brokenBricks.has('walkway-left') ? 'opacity-0' : ''}`}>
        <path data-casse-brique="walkway-left" d="M0 510 H245 L350 585 H610 V600 H342 L238 525 H0 Z" fill="url(#walkway-fill)" stroke="#7255be" strokeWidth="3" />
        <g fill="none" stroke="url(#walkway-edge)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" filter="drop-shadow(0 0 9px #ffda47)">
          <line data-pingu-surface="top" x1="0" y1="510" x2="245" y2="510" />
          <line data-pingu-ramp="" x1="245" y1="510" x2="350" y2="585" />
          <line data-pingu-surface="top" x1="350" y1="585" x2="610" y2="585" />
        </g>
        <g fill="#ffda47" filter="drop-shadow(0 0 7px #ffda47)">
          <rect x="384" y="580" width="13" height="9" rx="2" />
          <rect x="520" y="580" width="13" height="9" rx="2" />
        </g>
      </g>
      <g className={`transition-opacity duration-300 ${brokenBricks.has('walkway-right') ? 'opacity-0' : ''}`}>
        <path data-casse-brique="walkway-right" d="M990 585 H1250 L1355 510 H1600 V525 H1362 L1258 600 H990 Z" fill="url(#walkway-fill)" stroke="#7255be" strokeWidth="3" />
        <g fill="none" stroke="url(#walkway-edge)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="7" filter="drop-shadow(0 0 9px #ffda47)">
          <line data-pingu-surface="top" x1="990" y1="585" x2="1250" y2="585" />
          <line data-pingu-ramp="" x1="1250" y1="585" x2="1355" y2="510" />
          <line data-pingu-surface="top" x1="1355" y1="510" x2="1600" y2="510" />
        </g>
        <g fill="#ffda47" filter="drop-shadow(0 0 7px #ffda47)">
          <rect x="1067" y="580" width="13" height="9" rx="2" />
          <rect x="1203" y="580" width="13" height="9" rx="2" />
        </g>
      </g>
    </svg>
  );
}
