import { useState, useEffect } from 'react';

export const progressListeners = new Set<(p: number) => void>();

export function resetFFmpegProgress() {
  progressListeners.forEach(listener => {
    try { listener(0); } catch (e) { console.error(e); }
  });
}

export function useFFmpegProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleProgress = (p: number) => setProgress(p);
    progressListeners.add(handleProgress);
    return () => {
      progressListeners.delete(handleProgress);
    };
  }, []);

  return progress;
}
