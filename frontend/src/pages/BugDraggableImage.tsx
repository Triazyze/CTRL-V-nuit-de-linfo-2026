import React, { useState, useEffect } from 'react';

interface DraggableImageProps {
  src: string;
  alt: string;
}

export default function DraggableImage({ src, alt }: DraggableImageProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX - offsetX);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const currentX = e.clientX - startX;
      
      if (currentX >= -100 && currentX <= 100) {
        setOffsetX(currentX);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, startX]);

return (
    <div className="inline-block select-none p-4">
      <img
        src={src}
        alt={alt}
        onMouseDown={handleMouseDown}
        style={{
          transform: `translateX(${offsetX}px)`,
          clipPath: 'inset(0 70px 0 70px)', // Coupe 50px à droite et à gauche
        }}
        className={`cursor-grab active:cursor-grabbing transition-transform duration-75 w-64 rounded shadow-lg ${
          isDragging ? 'animate-pulse scale-[1.01] rotate-1' : ''
        }`}
      />
    </div>
  );
}