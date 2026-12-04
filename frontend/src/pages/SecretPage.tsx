import React from 'react';

export default function SecretPage() {
  return (
    <div 
      className="relative w-full h-screen bg-cover bg-center overflow-hidden flex flex-col items-center justify-center select-none"
      style={{ backgroundImage: "url('../../public/Bug/SecretRoom.jpeg')" }}
    >
      {/* Optionnel : un voile sombre léger si tu veux contraster le contenu par-dessus */}
      <div className="absolute inset-0 bg-black/20 pointer-events-none" />

    </div>
  );
}