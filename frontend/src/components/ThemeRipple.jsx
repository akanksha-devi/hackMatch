import React from 'react';
import { useThemeTransition } from '../context/ThemeTransitionContext';

/**
 * ThemeRipple — Lightweight GPU-only fallback overlay for browsers without View Transitions API.
 * Uses only transform & opacity (no clip-path or layout thrashing).
 */
export const ThemeRipple = () => {
  const { isTransitioning, targetTheme } = useThemeTransition();

  if (!isTransitioning) return null;

  const isSwitchingToLight = targetTheme === 'light';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-50 transition-opacity duration-300 ease-out opacity-100 ${
        isSwitchingToLight
          ? 'bg-white/60'
          : 'bg-[#070b18]/60'
      }`}
    />
  );
};

export default ThemeRipple;
