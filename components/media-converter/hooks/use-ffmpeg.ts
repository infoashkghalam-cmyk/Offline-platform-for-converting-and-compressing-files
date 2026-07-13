import { useContext } from 'react';
import { FFmpegContext } from './use-ffmpeg-context';

export { FFmpegProvider } from './use-ffmpeg-context';
export { resetFFmpegProgress, useFFmpegProgress } from './use-ffmpeg-progress';

/**
 * Hook to access the singleton FFmpeg instance and loading state context.
 */
export function useFFmpeg() {
  const context = useContext(FFmpegContext);
  if (!context) {
    throw new Error('useFFmpeg must be used within an FFmpegProvider');
  }
  return context;
}
