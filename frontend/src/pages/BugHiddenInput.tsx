import React, { useState } from 'react';

export default function HiddenInputAnomaly() {
  const [inputVal, setInputVal] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (inputVal.toLowerCase().trim() === "nuit de l'info") {
        setIsUnlocked(true);
        // Disparaît progressivement après 2 secondes d'affichage
        setTimeout(() => {
          setIsUnlocked(false);
        }, 2000);
      }
    }
  };

  return (
    <div className="relative inline-block">
      <input
        type="text"
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="on peut écrire ici ?.."
        className="opacity-0 hover:opacity-10 focus:opacity-80 transition-opacity duration-300 bg-black/40 border border-white text-sm outline-none px-3 py-1.5 text-white placeholder-gray-400 rounded"
      />
      <span 
        style={{ color: '#E8B438' }}
        className={`ml-2 text-xs font-mono transition-opacity duration-1000 ${
          isUnlocked ? 'opacity-100' : 'opacity-0'
        }`}
      >
        Tu as l'oeil
      </span>
    </div>
  );
}