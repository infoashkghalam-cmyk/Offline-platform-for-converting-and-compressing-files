export function buildVideoEncodeArgs(ext: string, targetQuality: string): string[] {
  const args: string[] = [];
  
  // Parse quality percentage
  const pct = isNaN(Number(targetQuality))
    ? (targetQuality === 'low' ? 30 : targetQuality === 'medium' ? 65 : 85)
    : Math.max(1, Math.min(100, Number(targetQuality)));

  if (ext === 'webm') {
    args.push('-c:v', 'libvpx', '-deadline', 'realtime', '-cpu-used', '5', '-c:a', 'libvorbis');
    // Useful VP8 CRF range: 4 (high quality) to 63 (low quality)
    // 100% => crf 4, 1% => crf 63
    const crf = Math.round(63 - ((pct - 1) / 99) * 59);
    // Useful bitrate: 100k to 5M
    const bitrateKbps = Math.round(100 + ((pct - 1) / 99) * 4900);
    args.push('-crf', crf.toString(), '-b:v', `${bitrateKbps}k`);
  } else if (ext === 'mp4' || ext === 'mkv') {
    args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'ultrafast', '-c:a', 'aac');
    // Useful H264 CRF range: 15 (near lossless) to 40 (low)
    // 100% => crf 15, 1% => crf 40
    const crf = Math.round(40 - ((pct - 1) / 99) * 25);
    args.push('-crf', crf.toString());
  } else if (ext === 'avi') {
    args.push('-c:v', 'mpeg4', '-c:a', 'libmp3lame');
    // Useful MPEG4 -q:v range: 2 (high quality) to 31 (low quality)
    // 100% => q:v 2, 1% => q:v 31
    const q_v = Math.round(31 - ((pct - 1) / 99) * 29);
    args.push('-q:v', q_v.toString());
  } else {
    args.push('-preset', 'ultrafast');
    const crf = Math.round(40 - ((pct - 1) / 99) * 25);
    args.push('-crf', crf.toString());
  }
  return args;
}
