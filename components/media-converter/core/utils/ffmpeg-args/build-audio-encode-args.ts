import { AUDIO_BITRATES } from '../../constants';

export function buildAudioEncodeArgs(ext: string, targetQuality: string): string[] {
  const args: string[] = ['-vn'];
  const bitrate = AUDIO_BITRATES.find(b => b.value === targetQuality)?.value || '192k';
  if (ext === 'mp3') {
    args.push('-codec:a', 'libmp3lame', '-b:a', bitrate);
  } else if (ext === 'ogg') {
    args.push('-codec:a', 'libvorbis', '-b:a', bitrate);
  } else if (ext === 'm4a' || ext === 'aac') {
    args.push('-codec:a', 'aac', '-b:a', bitrate);
  } else if (ext === 'flac') {
    args.push('-codec:a', 'flac');
  } else if (ext === 'wav') {
    args.push('-codec:a', 'pcm_s16le');
  }
  return args;
}
