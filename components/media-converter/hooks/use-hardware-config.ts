'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';

export type HardwareMode = 'auto' | 'max' | 'low' | 'manual';

/**
 * Hook to manage hardware concurrency configurations for FFmpeg web workers.
 * Syncs the preferred mode and thread count with localStorage.
 *
 * @returns {Object} Hardware configuration state and update handlers.
 * @returns {HardwareMode} returns.mode - Current hardware usage mode ('auto', 'max', 'low', 'manual').
 * @returns {Function} returns.changeMode - Updates the mode and persists it.
 * @returns {number} returns.manualThreads - The user-defined thread count.
 * @returns {Function} returns.changeThreads - Updates the manual thread count and persists it.
 * @returns {number} returns.maxConcurrency - The maximum logical cores available on the device.
 * @returns {number} returns.activeThreads - The effective thread count to be used by FFmpeg.
 */
export function useHardwareConfig() {
  const [mode, setMode] = useState<HardwareMode>('auto');
  const [manualThreads, setManualThreads] = useState<number>(2);
  const [maxConcurrency, setMaxConcurrency] = useState<number>(4);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    if (typeof window !== 'undefined') {
      const savedMode = localStorage.getItem('hw_mode') as HardwareMode;
      const savedThreads = localStorage.getItem('hw_threads');
      const concurrency = navigator.hardwareConcurrency || 4;
      setMaxConcurrency(concurrency);

      if (savedMode) {
        setMode(savedMode);
      }
      if (savedThreads) {
        setManualThreads(parseInt(savedThreads, 10));
      } else {
        setManualThreads(Math.max(1, Math.min(4, Math.floor(concurrency / 1.5))));
      }
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const changeMode = useCallback((newMode: HardwareMode) => {
    setMode(newMode);
    localStorage.setItem('hw_mode', newMode);
  }, []);

  const changeThreads = useCallback((threads: number) => {
    const validThreads = Math.max(1, Math.min(threads, maxConcurrency));
    setManualThreads(validThreads);
    localStorage.setItem('hw_threads', validThreads.toString());
  }, [maxConcurrency]);

  const getActiveThreads = (): number => {
    switch (mode) {
      case 'max':
        return maxConcurrency;
      case 'low':
        return Math.max(1, Math.floor(maxConcurrency / 4));
      case 'manual':
        return manualThreads;
      case 'auto':
      default:
        return Math.max(1, Math.min(4, Math.floor(maxConcurrency / 1.5)));
    }
  };

  const activeThreads = getActiveThreads();

  return useMemo(() => ({
    mode,
    changeMode,
    manualThreads,
    changeThreads,
    maxConcurrency,
    activeThreads,
  }), [mode, changeMode, manualThreads, changeThreads, maxConcurrency, activeThreads]);
}
