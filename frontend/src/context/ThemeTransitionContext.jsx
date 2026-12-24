import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { flushSync } from 'react-dom';
import { useTheme } from './ThemeContext';

const ThemeTransitionContext = createContext({
  isTransitioning: false,
  transitionProgress: 0,
  collapseAmount: 0,
  rippleOrigin: { x: 0, y: 0 },
  targetTheme: 'dark',
  fromTheme: 'light',
  startTransition: () => {},
  transitionRef: { current: null },
});

/**
 * ThemeTransitionProvider — Zero-stutter, GPU-composited theme switching.
 *
 * Uses the native View Transitions API when available for effortless 60–120fps
 * hardware-accelerated transitions without hammering React with 60fps state updates.
 * Falls back to a lightweight CSS transform/opacity fade on older browsers.
 */
export const ThemeTransitionProvider = ({ children }) => {
  const { resolvedTheme, setTheme } = useTheme();

  const [isTransitioning, setIsTransitioning] = useState(false);
  const [rippleOrigin, setRippleOrigin] = useState({ x: 0, y: 0 });
  const [targetTheme, setTargetTheme] = useState(resolvedTheme === 'dark' ? 'light' : 'dark');
  const [fromTheme, setFromTheme] = useState(resolvedTheme);

  const transitionRef = useRef({
    active: false,
    startTime: 0,
    duration: 380,
    progress: 0,
    collapseAmount: 0,
    targetTheme: 'light',
    fromTheme: 'dark',
    origin: { x: 0, y: 0 },
    themeSwitched: false,
  });

  const timerRef = useRef(null);

  const isReducedMotion = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const applyThemeImmediate = useCallback((nextTheme) => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.remove('dark', 'light');
      root.classList.add(nextTheme);
      root.setAttribute('data-theme', nextTheme);
      root.style.colorScheme = nextTheme;
    }
    setTheme(nextTheme);
  }, [setTheme]);

  const startTransition = useCallback((originPoint) => {
    if (transitionRef.current.active) return;

    const reduced = isReducedMotion();
    const currentTheme = resolvedTheme;
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    const origin = originPoint || {
      x: typeof window !== 'undefined' ? window.innerWidth / 2 : 0,
      y: typeof window !== 'undefined' ? window.innerHeight / 2 : 0,
    };

    transitionRef.current.active = true;
    transitionRef.current.fromTheme = currentTheme;
    transitionRef.current.targetTheme = nextTheme;
    transitionRef.current.origin = origin;

    // Preferred path: Native View Transitions API (pure GPU compositor, zero stutter)
    if (!reduced && typeof document !== 'undefined' && typeof document.startViewTransition === 'function') {
      const maxRadius = Math.hypot(
        Math.max(origin.x, window.innerWidth - origin.x),
        Math.max(origin.y, window.innerHeight - origin.y)
      );

      document.documentElement.style.setProperty('--theme-origin-x', `${origin.x}px`);
      document.documentElement.style.setProperty('--theme-origin-y', `${origin.y}px`);
      document.documentElement.style.setProperty('--theme-ripple-radius', `${maxRadius}px`);

      const vt = document.startViewTransition(() => {
        flushSync(() => {
          applyThemeImmediate(nextTheme);
        });
      });

      vt.finished.finally(() => {
        transitionRef.current.active = false;
      });
      return;
    }

    // Lightweight fallback: zero per-frame React re-renders
    setRippleOrigin(origin);
    setFromTheme(currentTheme);
    setTargetTheme(nextTheme);
    setIsTransitioning(true);

    const switchDelay = reduced ? 0 : 120;
    const endDelay = reduced ? 160 : 380;

    if (timerRef.current) clearTimeout(timerRef.current);

    setTimeout(() => {
      applyThemeImmediate(nextTheme);
    }, switchDelay);

    timerRef.current = setTimeout(() => {
      transitionRef.current.active = false;
      setIsTransitioning(false);
    }, endDelay);
  }, [resolvedTheme, applyThemeImmediate, isReducedMotion]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return (
    <ThemeTransitionContext.Provider
      value={{
        isTransitioning,
        transitionProgress: isTransitioning ? 1 : 0,
        collapseAmount: 0,
        rippleOrigin,
        targetTheme,
        fromTheme,
        startTransition,
        transitionRef,
      }}
    >
      {children}
    </ThemeTransitionContext.Provider>
  );
};

export const useThemeTransition = () => useContext(ThemeTransitionContext);

export default ThemeTransitionContext;
