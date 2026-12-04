import React, { useState, useEffect } from 'react';

interface DraggableImageProps {
  src: string;
  alt: string;
  casseBrique?: string;
}

export default function DraggableImage({ src, alt, casseBrique }: DraggableImageProps) {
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
      
      if (currentX >= 0 && currentX <= 300) {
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
        data-casse-brique={casseBrique}
        onMouseDown={handleMouseDown}
        style={{
          transform: `translateX(${offsetX}px)`,
        }}
        className={`cursor-grab active:cursor-grabbing transition-transform duration-75 w-64 rounded shadow-lg ${
          isDragging ? 'animate-pulse scale-[1.01] rotate-1' : ''
        }`}
      />
    </div>
  );
}
