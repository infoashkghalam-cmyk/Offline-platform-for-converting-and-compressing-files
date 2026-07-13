import { ArgOptions } from './types';
import { buildImageArgs } from './build-image-args';
import { buildFormatOnlyArgs } from './build-format-only-args';
import { buildVideoEncodeArgs } from './build-video-encode-args';
import { buildAudioEncodeArgs } from './build-audio-encode-args';
import { buildFallbackFFmpegArgs } from './build-fallback-args';

export type { ArgOptions };
export { buildFallbackFFmpegArgs };

/**
 * Builds the array of command-line arguments for FFmpeg based on the target conversion options.
 */
export function buildFFmpegArgs(inputName: string, outputName: string, options: ArgOptions): string[] {
  const { type, targetFormat, targetQuality, isFormatOnly, threads } = options;
  const ext = targetFormat.toLowerCase();
  const actualThreads = ext === 'webm' ? '1' : threads;
  const args = ['-i', inputName, '-threads', actualThreads];

  if (type === 'image') {
    const inputExt = inputName.split('.').pop()?.toLowerCase() || '';
    args.push(...buildImageArgs(ext, targetQuality, isFormatOnly, inputExt));
  } else if (isFormatOnly) {
    args.push(...buildFormatOnlyArgs(type, ext));
  } else {
    if (type === 'audio') {
      args.push(...buildAudioEncodeArgs(ext, targetQuality));
    } else if (type === 'video') {
      args.push(...buildVideoEncodeArgs(ext, targetQuality));
    }
  }

  args.push('-map_metadata', '0', outputName);
  return args;
}
