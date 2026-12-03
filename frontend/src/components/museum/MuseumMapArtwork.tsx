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
    const link = svg?.parentElement?.querySelector('[data-museum-gallery]');
    if (!svg || !link) return;

    const measure = () => {
      const svgBounds = svg.getBoundingClientRect();
      const linkBounds = link.getBoundingClientRect();
      if (!svgBounds.width || !svgBounds.height || !linkBounds.width) return;

      const scaleX = 1600 / svgBounds.width;
      const scaleY = 650 / svgBounds.height;
      setGallery({
        left: (linkBounds.left - svgBounds.left) * scaleX,
        right: (linkBounds.right - svgBounds.left) * scaleX,
        top: (linkBounds.top - svgBounds.top) * scaleY,
        bottom: (linkBounds.bottom - svgBounds.top) * scaleY,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(svg);
    observer.observe(link);
    return () => observer.disconnect();
  }, []);

  const openGallery = (event: MouseEvent<Element>, path: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigate(path);
  };

  const galleries = [
    { path: '/2026-2031', label: 'Galerie 2026 à 2031', points: `80,${gallery.top} ${gallery.left},${gallery.top} ${gallery.left},${gallery.bottom}` },
    { path: '/2031-2036', label: 'Galerie 2031 à 2036', points: `80,${gallery.top} ${gallery.left},${gallery.bottom} 80,${gallery.bottom}` },
    { path: '/2036-2041', label: 'Galerie 2036 à 2041', points: `${gallery.right},${gallery.top} 1520,${gallery.top} ${gallery.right},${gallery.bottom}` },
    { path: '/2041-2046', label: 'Galerie 2041 à 2046', points: `${gallery.right},${gallery.bottom} 1520,${gallery.top} 1520,${gallery.bottom}` },
  ];

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1600 650"
      preserveAspectRatio="none"
      role="group"
      aria-label="Les quatre galeries du musée"
    >
      <rect
        data-pingu-floor=""
        data-pingu-surface="bottom"
        x="30"
        y="35"
        width="1540"
        height="570"
        rx="26"
        className="fill-none stroke-nuit-cream/75 stroke-[5px]"
      />
      <g className="fill-nuit-deep/15 stroke-nuit-cream/65 stroke-[4px] [stroke-linejoin:round]">
        <rect data-pingu-surface="both" x="80" y={gallery.top} width={gallery.left - 80} height={gallery.bottom - gallery.top} />
        <rect data-pingu-surface="both" x={gallery.right} y={gallery.top} width={1520 - gallery.right} height={gallery.bottom - gallery.top} />
      </g>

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
  );
}
