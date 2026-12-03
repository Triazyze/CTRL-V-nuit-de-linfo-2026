import { useLayoutEffect, useRef, useState } from 'react';

type GalleryGeometry = {
  left: number;
  right: number;
  top: number;
  bottom: number;
};

// Le dessin du musée peut être remplacé sans toucher au lien de navigation.
export default function MuseumMapArtwork() {
  const svgRef = useRef<SVGSVGElement>(null);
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

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox="0 0 1600 650"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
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

      <g className="fill-none stroke-nuit-cyan/90 stroke-[8px] [stroke-linecap:round]">
        <line data-pingu-ramp="" x1="80" y1={gallery.top} x2={gallery.left} y2={gallery.bottom} />
        <line data-pingu-ramp="" x1={gallery.right} y1={gallery.bottom} x2="1520" y2={gallery.top} />
      </g>
    </svg>
  );
}
