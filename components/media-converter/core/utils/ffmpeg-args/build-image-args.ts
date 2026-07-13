/**
 * Builds the array of command-line arguments for image encoding in FFmpeg.
 * Supports JPEG/JPG, WEBP, and PNG with advanced, professional optimizations.
 * 
 * @param {string} ext - The target file extension (e.g. 'webp', 'png', 'jpg').
 * @param {string} targetQuality - The user-selected target quality (preset or percentage).
 * @param {boolean} [isFormatOnly] - If true, converts format with minimum quality loss (lossless where possible).
 * @param {string} [inputExt] - The original format of the input file (to make intelligent optimization decisions).
 * @returns {string[]} The list of FFmpeg command-line arguments.
 */
export function buildImageArgs(ext: string, targetQuality: string, isFormatOnly?: boolean, inputExt?: string): string[] {
  const args: string[] = [];
  
  // Normalize extensions
  const targetExt = ext.toLowerCase();
  const srcExt = inputExt ? inputExt.toLowerCase() : '';

  // Parse quality percentage
  const pct = isNaN(Number(targetQuality))
    ? (targetQuality === 'low' ? 30 : targetQuality === 'medium' ? 65 : 85)
    : Math.max(1, Math.min(100, Number(targetQuality)));

  // 1. High-Fidelity / Visually Lossless Conversion ("Format-Only without quality loss")
  if (isFormatOnly) {
    if (targetExt === 'webp') {
      if (srcExt === 'png') {
        // PNG -> WebP (Highly Optimized Visually Lossless / Near-Lossless):
        // Since some minor visual loss is acceptable, we utilize lossy WebP at quality 85.
        // Pair with -compression_level 6 (highest compression search) and -preset drawing for maximum size reduction.
        args.push('-lossless', '0', '-q:v', '85', '-compression_level', '6', '-preset', 'drawing');
      } else if (srcExt === 'jpg' || srcExt === 'jpeg') {
        // JPG -> WebP (Highly Optimized Visually Lossless):
        // JPG is already lossy. We use lossy WebP at quality 82, compression level 6,
        // and preset photo to achieve extreme compression with visually indistinguishable results.
        args.push('-lossless', '0', '-q:v', '82', '-compression_level', '6', '-preset', 'photo');
      } else {
        // Default fallback: high compression lossy WebP
        args.push('-lossless', '0', '-q:v', '85', '-compression_level', '6');
      }
    } 
    else if (targetExt === 'png') {
      // PNG is lossless. Optimize structure and compression levels.
      args.push('-pred', 'mixed', '-compression_level', '6');
    } 
    else if (targetExt === 'jpeg' || targetExt === 'jpg') {
      // JPG is lossy. Use maximum possible quality, optimal huffman tables, and progressive encoding.
      args.push('-q:v', '1', '-progressive', '1', '-huffman', 'optimal');
      
      // Beautifully flatten PNG alpha channels onto a white canvas to prevent ugly black backgrounds!
      if (srcExt === 'png') {
        args.push('-vf', 'split[transparent][main];[transparent]drawbox=c=white:t=fill[white];[white][main]overlay=shortest=1');
      }
    }
  } 
  // 2. Standard Conversion (Using user-specified quality sliders)
  else {
    if (targetExt === 'webp') {
      const isDrawing = srcExt === 'png';
      args.push('-lossless', '0', '-q:v', pct.toString(), '-compression_level', '5');
      if (isDrawing) {
        args.push('-preset', 'drawing');
      } else if (srcExt === 'jpg' || srcExt === 'jpeg') {
        args.push('-preset', 'photo');
      }
    } 
    else if (targetExt === 'jpeg' || targetExt === 'jpg') {
      // -q:v range 1 to 31 where 1 is best, 31 is worst
      const q_v = Math.round(31 - ((pct - 1) / 99) * 30);
      args.push('-q:v', q_v.toString(), '-progressive', '1', '-huffman', 'optimal');
      
      // Beautifully flatten PNG alpha channels onto a white canvas to prevent ugly black backgrounds!
      if (srcExt === 'png') {
        args.push('-vf', 'split[transparent][main];[transparent]drawbox=c=white:t=fill[white];[white][main]overlay=shortest=1');
      }
    } 
    else if (targetExt === 'png') {
      // Map quality percentage to compression level
      const compressionLevel = pct < 40 ? '3' : pct < 75 ? '5' : '6';
      args.push('-pred', 'mixed', '-compression_level', compressionLevel);
    }
  }

  return args;
}


