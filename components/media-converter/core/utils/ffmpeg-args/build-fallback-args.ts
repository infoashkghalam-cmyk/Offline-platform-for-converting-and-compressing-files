import { ArgOptions } from './types';

export function buildFallbackFFmpegArgs(inputName: string, outputName: string, options: Omit<ArgOptions, 'isFormatOnly'>): string[] {
  const { type, targetFormat, threads, targetQuality } = options;
  const ext = targetFormat.toLowerCase();
  const actualThreads = ext === 'webm' ? '1' : threads;
  const args = ['-i', inputName, '-threads', actualThreads];
  
  if (type === 'audio') {
    args.push('-vn');
    const bitrate = '320k';
    if (ext === 'mp3') args.push('-codec:a', 'libmp3lame', '-b:a', bitrate);
    else if (ext === 'ogg') args.push('-codec:a', 'libvorbis', '-b:a', bitrate);
    else if (ext === 'm4a' || ext === 'aac') args.push('-codec:a', 'aac', '-b:a', bitrate);
    else if (ext === 'flac') args.push('-codec:a', 'flac');
    else if (ext === 'wav') args.push('-codec:a', 'pcm_s16le');
  } else if (type === 'video') {
    if (ext === 'webm') {
      args.push('-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '5', '-c:a', 'libvorbis');
      if (targetQuality === 'low') args.push('-crf', '32', '-b:v', '800k');
      else if (targetQuality === 'medium') args.push('-crf', '24', '-b:v', '1.5M');
      else args.push('-crf', '16', '-b:v', '3M');
    } else if (ext === 'mp4' || ext === 'mkv') {
      args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'ultrafast', '-c:a', 'aac');
      if (targetQuality === 'low') args.push('-crf', '28');
      else if (targetQuality === 'medium') args.push('-crf', '23');
      else args.push('-crf', '18');
    } else if (ext === 'avi') {
      args.push('-c:v', 'mpeg4', '-c:a', 'libmp3lame');
      if (targetQuality === 'low') args.push('-q:v', '9');
      else if (targetQuality === 'medium') args.push('-q:v', '5');
      else args.push('-q:v', '3');
    } else {
      args.push('-preset', 'ultrafast');
      if (targetQuality === 'low') args.push('-crf', '28');
      else if (targetQuality === 'medium') args.push('-crf', '23');
      else args.push('-crf', '18');
    }
  }
  
  args.push('-map_metadata', '0', outputName);
  return args;
}
