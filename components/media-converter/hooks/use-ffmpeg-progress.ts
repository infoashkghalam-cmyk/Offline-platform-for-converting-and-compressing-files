import { useState, useEffect, useRef } from 'react';

export const progressListeners = new Set<(p: number) => void>();

export function resetFFmpegProgress() {
  progressListeners.forEach(listener => {
    try { listener(0); } catch (e) { console.error(e); }
  });
}

export function useFFmpegProgress(throttleMs = 50) {
  const [progress, setProgress] = useState(0);
  const lastUpdateTimeRef = useRef(0);

  useEffect(() => {
    const handleProgress = (p: number) => {
      const now = Date.now();
      // Always update on 0 (start) and 100 (complete) to prevent skipped boundary states
      if (p === 0 || p === 100 || now - lastUpdateTimeRef.current >= throttleMs) {
        setProgress(p);
        lastUpdateTimeRef.current = now;
      }
    };

    progressListeners.add(handleProgress);
    return () => {
      progressListeners.delete(handleProgress);
    };
  }, [throttleMs]);

  return progress;
}
