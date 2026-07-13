export function buildFormatOnlyArgs(type: 'video' | 'audio', ext: string): string[] {
  const args: string[] = [];
  if (type === 'video') {
    if (ext === 'webm') {
      args.push('-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '8', '-crf', '36', '-b:v', '600k', '-vf', "scale='min(1280,iw)':-2", '-c:a', 'libvorbis', '-b:a', '96k');
    } else if (ext === 'mp4' || ext === 'mkv') {
      args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'ultrafast', '-crf', '28', '-vf', "scale='min(1280,iw)':-2", '-c:a', 'aac', '-b:a', '96k');
    } else if (ext === 'avi') {
      args.push('-c:v', 'mpeg4', '-q:v', '7', '-vf', "scale='min(1280,iw)':-2", '-c:a', 'libmp3lame', '-b:a', '96k');
    } else {
      args.push('-preset', 'ultrafast', '-crf', '28', '-vf', "scale='min(1280,iw)':-2");
    }
  } else if (type === 'audio') {
    args.push('-vn');
    if (ext === 'mp3') args.push('-codec:a', 'libmp3lame', '-b:a', '128k');
    else if (ext === 'ogg') args.push('-codec:a', 'libvorbis', '-b:a', '128k');
    else if (ext === 'm4a' || ext === 'aac') args.push('-codec:a', 'aac', '-b:a', '128k');
    else if (ext === 'flac') args.push('-codec:a', 'flac');
    else if (ext === 'wav') args.push('-codec:a', 'pcm_s16le');
  }
  return args;
}
