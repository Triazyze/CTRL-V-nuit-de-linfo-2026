import { useEffect, useRef, useState } from 'react';

// Le dessin du musée peut être remplacé sans toucher au lien de navigation.
export default function MuseumMapArtwork() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [rampRun, setRampRun] = useState(360);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const observer = new ResizeObserver(() => {
      const { width, height } = svg.getBoundingClientRect();
      if (width > 0) setRampRun(Math.min(495, 290 * height * 1600 / (650 * width)));
    });
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1600 650"
      preserveAspectRatio="none"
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
        <rect data-pingu-floor="" data-pingu-surface="bottom" x="30" y="35" width="1540" height="570" rx="26" />
        <rect x="45" y="50" width="1510" height="540" rx="15" className="stroke-nuit-cream/35 stroke-2" />

        <rect data-pingu-surface="bottom" x="80" y="180" width="495" height="290" />
        <rect data-pingu-surface="bottom" x="1025" y="180" width="495" height="290" />
        <rect x="690" y="60" width="220" height="65" />
        <rect data-pingu-surface="bottom" x="690" y="525" width="220" height="65" />

        <rect
          data-pingu-surface="both"
          x="575"
          y="125"
          width="450"
          height="400"
          fill="url(#museum-wall-light)"
          className="stroke-nuit-yellow stroke-[7px]"
        />
        <rect x="590" y="140" width="420" height="370" className="stroke-nuit-cream/60 stroke-2" />
      </g>

      <g className="fill-none stroke-nuit-cyan stroke-[9px] [stroke-linecap:round]">
        <line data-pingu-ramp="" x1={575 - rampRun} y1="470" x2="575" y2="180" />
        <line data-pingu-ramp="" x1="1025" y1="180" x2={1025 + rampRun} y2="470" />
      </g>

      <circle cx="800" cy="548" r="5" className="fill-nuit-cyan" />
      <text
        x="800"
        y="574"
        textAnchor="middle"
        className="fill-nuit-white font-sans text-[14px] tracking-[2px]"
      >
        VOUS ÊTES ICI
      </text>
    </svg>
  );
}
