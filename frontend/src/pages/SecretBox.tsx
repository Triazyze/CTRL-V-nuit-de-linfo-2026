import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';


export default function SecretPortal() {
  const navigate = useNavigate();

  // Génération de 15 trajectoires fluides et continues
  const particles = useMemo(() => {
    return Array.from({ length: 15 }).map(() => {
      const angle = Math.random() * Math.PI * 2;
      const distance = 50 + Math.random() * 50;
      
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      const curveAngle = angle + (Math.random() - 0.5) * 0.8;
      const curveDistance = distance * 0.5;
      const cx = Math.cos(curveAngle) * curveDistance;
      const cy = Math.sin(curveAngle) * curveDistance;

      return {
        tx,
        ty,
        cx,
        cy,
        size: 3 + Math.random() * 3,
        duration: 1.2 + Math.random() * 0.8,
        delay: Math.random() * 1.2,
      };
    });
  }, []);

  return (
    <div
      onClick={() => navigate('/SecretPage')}
      style={{ width: '50px', height: '50px' }}
      // Ajout de z-10 (ou z-0) pour qu'il reste sous les éléments au premier plan (ex: z-20 ou z-50)
      className="relative z-10 cursor-pointer  flex items-center justify-center text-xs text-white font-mono overflow-visible group"
      aria-label="Portail secret"
    >
      <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
        {particles.map((p, i) => (
          <span
            key={i}
            className="absolute bg-amber-300 rounded-full shadow-[0_0_8px_#ffda47]"
            style={
              {
                width: `${p.size}px`,
                height: `${p.size}px`,
                '--cx': `${p.cx}px`,
                '--cy': `${p.cy}px`,
                '--tx': `${p.tx}px`,
                '--ty': `${p.ty}px`,
                animation: `smoothSpline ${p.duration}s infinite linear`,
                animationDelay: `${p.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
      <style>{`
        @keyframes smoothSpline {
          0% {
            transform: translate(0, 0) scale(0.1);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          50% {
            transform: translate(var(--cx), var(--cy)) scale(1);
            opacity: 1;
          }
          85% {
            opacity: 0.8;
          }
          100% {
            transform: translate(var(--tx), var(--ty)) scale(0.3);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
}