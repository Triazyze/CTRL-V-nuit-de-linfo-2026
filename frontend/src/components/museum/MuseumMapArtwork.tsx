import { useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';

type GalleryGeometry = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export default function MuseumMapArtwork() {
  const svgRef = useRef<SVGSVGElement>(null);
  const navigate = useNavigate();
  const [gallery, setGallery] = useState<GalleryGeometry>({
    left: 575,
    right: 1025,
    top: 125,
    bottom: 525,
  });

  useLayoutEffect(() => {
    const svg = svgRef.current;
    const galleryWall = svg?.parentElement?.querySelector('[data-museum-gallery]');
    if (!svg || !galleryWall) return;

    const measure = () => {
      const svgBounds = svg.getBoundingClientRect();
      const wallBounds = galleryWall.getBoundingClientRect();
      if (!svgBounds.width || !svgBounds.height || !wallBounds.width) return;

      const scaleX = 1600 / svgBounds.width;
      const scaleY = 650 / svgBounds.height;
      setGallery({
        left: (wallBounds.left - svgBounds.left) * scaleX,
        right: (wallBounds.right - svgBounds.left) * scaleX,
        top: (wallBounds.top - svgBounds.top) * scaleY,
        bottom: (wallBounds.bottom - svgBounds.top) * scaleY,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    observer.observe(galleryWall);
    return () => observer.disconnect();
  }, []);

  const openGallery = (event: MouseEvent<Element>, path: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(path);
  };

  const galleries = [
    { path: '/2026-2031', label: 'Galerie 2026 à 2031', number: '01', years: '2026–2031', x: (80 + gallery.left * 2) / 3, y: (gallery.top * 2 + gallery.bottom) / 3, points: `80,${gallery.top} ${gallery.left},${gallery.top} ${gallery.left},${gallery.bottom}` },
    { path: '/2031-2036', label: 'Galerie 2031 à 2036', number: '02', years: '2031–2036', x: (160 + gallery.left) / 3, y: (gallery.top + gallery.bottom * 2) / 3, points: `80,${gallery.top} ${gallery.left},${gallery.bottom} 80,${gallery.bottom}` },
    { path: '/2036-2041', label: 'Galerie 2036 à 2041', number: '03', years: '2036–2041', x: (gallery.right * 2 + 1520) / 3, y: (gallery.top * 2 + gallery.bottom) / 3, points: `${gallery.right},${gallery.top} 1520,${gallery.top} ${gallery.right},${gallery.bottom}` },
    { path: '/2041-2046', label: 'Galerie 2041 à 2046', number: '04', years: '2041–2046', x: (gallery.right + 3040) / 3, y: (gallery.top + gallery.bottom * 2) / 3, points: `${gallery.right},${gallery.bottom} 1520,${gallery.top} 1520,${gallery.bottom}` },
  ];

  return (
    <>
      <svg
        ref={svgRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 1600 650"
        preserveAspectRatio="none"
        role="group"
        aria-label="Les quatre galeries du musée"
      >
        <defs>
          <linearGradient id="museum-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2756aa" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#14255e" stopOpacity="0.98" />
          </linearGradient>
          <radialGradient id="museum-spotlight">
            <stop offset="0%" stopColor="#fff1a1" stopOpacity="0.13" />
            <stop offset="100%" stopColor="#fff1a1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect
          data-pingu-floor=""
          data-pingu-surface="bottom"
          x="30"
          y="35"
          width="1540"
          height="570"
          rx="26"
          className="fill-none stroke-nuit-cream/80 stroke-[5px]"
        />
        <g className="stroke-nuit-cream/75 stroke-[5px] [stroke-linejoin:round]">
          <rect data-pingu-surface="both" x="80" y={gallery.top} width={gallery.left - 80} height={gallery.bottom - gallery.top} fill="url(#museum-floor)" />
          <rect data-pingu-surface="both" x={gallery.right} y={gallery.top} width={1520 - gallery.right} height={gallery.bottom - gallery.top} fill="url(#museum-floor)" />
        </g>
        <ellipse cx={(80 + gallery.left) / 2} cy={(gallery.top + gallery.bottom) / 2} rx={(gallery.left - 80) / 2} ry={(gallery.bottom - gallery.top) / 2} fill="url(#museum-spotlight)" />
        <ellipse cx={(gallery.right + 1520) / 2} cy={(gallery.top + gallery.bottom) / 2} rx={(1520 - gallery.right) / 2} ry={(gallery.bottom - gallery.top) / 2} fill="url(#museum-spotlight)" />

        {galleries.map(({ path, label, points }) => (
          <a
            key={path}
            href={path}
            aria-label={label}
            className="group pointer-events-auto cursor-pointer"
            onClick={(event) => openGallery(event, path)}
          >
            <polygon
              points={points}
              className="fill-nuit-cyan/5 stroke-transparent stroke-[4px] transition-colors duration-200 group-hover:fill-nuit-cyan/20 group-focus-visible:fill-nuit-yellow/20 group-focus-visible:stroke-nuit-yellow motion-reduce:transition-none"
            />
          </a>
        ))}

        <g className="fill-none stroke-nuit-cyan/90 stroke-[8px] [stroke-linecap:round]">
          <line data-pingu-ramp="" x1="80" y1={gallery.top} x2={gallery.left} y2={gallery.bottom} />
          <line data-pingu-ramp="" x1={gallery.right} y1={gallery.bottom} x2="1520" y2={gallery.top} />
        </g>

        {/* Signalétique au sol : ces chemins n'ajoutent aucune surface au jeu de Pingu. */}
        <path
          d={`M800 ${gallery.bottom + 15} V560`}
          className="fill-none stroke-nuit-yellow/75 stroke-[3px] [stroke-dasharray:4_11]"
        />
        <path
          d={`m789 ${gallery.bottom + 26} 11 -12 11 12`}
          className="fill-none stroke-nuit-yellow/85 stroke-[3px] [stroke-linecap:round] [stroke-linejoin:round]"
        />
        <path
          d="M800 560 H1360"
          className="fill-none stroke-nuit-cyan/45 stroke-[2px] [stroke-dasharray:3_12]"
        />
      </svg>
      {galleries.map(({ path, number, years, x, y }) => (
        <div
          key={path}
          aria-hidden="true"
          style={{ left: `${x / 16}%`, top: `${y / 6.5}%` }}
          className="pointer-events-none absolute z-1 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
        >
          <span className="hidden font-display text-[clamp(1.5rem,2.8vw,2.8rem)] font-black leading-none text-nuit-yellow sm:block">{number}</span>
          <span className="hidden h-px w-12 bg-nuit-yellow/70 sm:mt-2 sm:block" />
          <span className="whitespace-nowrap font-display text-[clamp(0.7rem,1.5vw,1.5rem)] font-bold leading-none text-nuit-white drop-shadow-[0_2px_10px_rgba(10,20,65,0.7)] sm:mt-3">{years}</span>
        </div>
      ))}
    </>
  );
}
