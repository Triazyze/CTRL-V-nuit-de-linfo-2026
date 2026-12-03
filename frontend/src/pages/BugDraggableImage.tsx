import React, { useState } from 'react';

interface DraggableImageProps {
  src: string;
  alt: string;
}

export default function DraggableShakingImage({ src, alt }: DraggableImageProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setStartX(e.clientX - offsetX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const currentX = e.clientX - startX;
    
    // Contrainte entre -100px et 100px
    if (currentX >= -100 && currentX <= 100) {
      setOffsetX(currentX);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div 
      className="inline-block select-none p-4"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <img
        src={src}
        alt={alt}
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