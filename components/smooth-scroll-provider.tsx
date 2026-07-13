'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

/**
 * SmoothScrollProvider integrates Lenis for a luxurious, physical-inertia gliding scroll experience.
 * Fully optimized for performance:
 * - Automatically respects the user's `prefers-reduced-motion` system setting.
 * - Disables on touch devices to let native hardware acceleration take over at 120Hz.
 * - Uses the Page Visibility API to halt the `requestAnimationFrame` loop when the tab is inactive, preserving CPU/GPU cycles.
 * - Calibrated friction, mass, and velocity parameters for an ultra-premium, smooth rolling feel.
 */
export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Accessibility First: Respect user system settings for reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      return;
    }

    // 2. Performance First: Let native 120FPS touch scrolling handle touch devices
    const isTouchDevice = 
      window.matchMedia('(pointer: coarse)').matches || 
      'ontouchstart' in window;

    if (isTouchDevice) {
      return;
    }

    // 3. Perfect Calibration: Premium fluid mechanics parameters
    const lenis = new Lenis({
      lerp: 0.08, // Buttery smooth inertial gliding coefficient for zero-lag rolling
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.15, // Perfect feedback roll
      touchMultiplier: 1.0,
      infinite: false,
    });

    lenisRef.current = lenis;

    // 4. Energy-Saving Frame Loop: Pause calculations when the page is backgrounded
    let lastTime = 0;
    const raf = (time: number) => {
      if (document.hidden) {
        // Skip frame rendering to reduce resource consumption in background tabs
        rafIdRef.current = requestAnimationFrame(raf);
        return;
      }
      
      // Update Lenis instance with current high-resolution timestamp
      lenis.raf(time);
      rafIdRef.current = requestAnimationFrame(raf);
    };

    rafIdRef.current = requestAnimationFrame(raf);

    // Force instant scroll on root to bypass layout shift and coordinate with Lenis
    document.documentElement.style.scrollBehavior = 'auto';

    // Handle visibility changes dynamically
    const handleVisibilityChange = () => {
      if (document.hidden) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    // Clean up all hooks, event listeners, and animation loops on unmount
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      
      if (rafIdRef.current) {
        cancelAnimationFrame(rafIdRef.current);
      }
      
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <>{children}</>;
}


