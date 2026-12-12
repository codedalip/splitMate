import React, { useEffect, useState, useRef } from 'react';

/**
 * ScrollDivider
 * Renders a full-width 1px rail with DeepBook-style 6px blue data cubes
 * that travel horizontally across the line as the user scrolls down and up.
 */
export const ScrollDivider = ({ className = '', id = '' }) => {
  const containerRef = useRef(null);
  const [progress, setProgress] = useState(0.2);

  useEffect(() => {
    let animId = null;

    const updateScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight || 800;

      // Calculate relative progress from when divider enters viewport bottom to when it leaves top
      const start = windowHeight * 1.1; // starts slightly before entering
      const end = -rect.height - 50; // ends when fully scrolled past top
      const current = rect.top;

      const p = 1 - (current - end) / (start - end);
      const clamped = Math.max(0, Math.min(1, p));
      setProgress(clamped);
    };

    const onScroll = () => {
      if (animId) cancelAnimationFrame(animId);
      animId = requestAnimationFrame(updateScroll);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    updateScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', updateScroll);
      if (animId) cancelAnimationFrame(animId);
    };
  }, []);

  // Cube 1 travels horizontally from Left to Right (e.g. 5% to 90%)
  const cube1Left = 5 + progress * 85;

  // Cube 2 travels horizontally from Right to Left (e.g. 92% to 8%)
  const cube2Left = 92 - progress * 84;

  return (
    <div
      ref={containerRef}
      id={id}
      className={`relative w-full h-10 flex items-center justify-center overflow-hidden select-none pointer-events-none ${className}`}
    >
      {/* 1px dark grey track line across full screen matching screenshot */}
      <div className="absolute inset-x-0 h-[1px] bg-[#22262a]" />

      {/* Subtle center highlight rail */}
      <div className="absolute inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#6a7681]/30 to-transparent" />

      {/* Cube 1 (Travels Left -> Right as you scroll down) */}
      <div
        className="absolute top-1/2 -translate-y-1/2 w-[7px] h-[7px] bg-[#1E6EF3] rounded-[1px] shadow-[0_0_6px_rgba(30,110,243,0.6)] z-10 will-change-transform transition-transform duration-75"
        style={{
          left: `${cube1Left}%`,
        }}
      />

      {/* Cube 2 (Travels Right -> Left as you scroll down) */}
      <div
        className="absolute top-1/2 -translate-y-1/2 w-[7px] h-[7px] bg-[#1E6EF3] rounded-[1px] shadow-[0_0_6px_rgba(30,110,243,0.6)] z-10 will-change-transform transition-transform duration-75"
        style={{
          left: `${cube2Left}%`,
        }}
      />
    </div>
  );
};
