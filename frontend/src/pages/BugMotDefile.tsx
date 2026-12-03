import React, { useState, useEffect } from 'react';

export default function AnomalieMot() {
    const [scrollY, setScrollY]= useState(0);

    useEffect(() => {
    const handleScroll = () => 
      setScrollY(window.scrollY);
      window.addEventListener('scroll',handleScroll)
      return() => window.removeEventListener('scroll', handleScroll);
    },[]);
    const offset = scrollY < 600 ? (0 - scrollY) * 0.1 : 0;

  return (
    <div className="h-[200vh] p-60">
      <p className="text-lg">
        Observez bien cet artefact de la collection : 
        <span
          style={{ transform: `translateX(${offset}px)` }}
          className="inline-block transition-transform duration-75 font-semibold text-amber-600 mx-1"
        >
          silence
        </span>
        qui semble flotter hors de sa trajectoire.
      </p>
    </div>
  );
}
