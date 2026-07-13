import { FFmpeg } from '@ffmpeg/ffmpeg';
import { fetchFile } from '@ffmpeg/util';
import { buildFFmpegArgs, buildFallbackFFmpegArgs } from '../core/utils/ffmpeg-args';
import { getMimeType, formatFileSize } from '../core/utils';
import { FileDetails } from '../core/types';

interface ConversionParams {
  ffmpeg: FFmpeg;
  activeFile: FileDetails;
  targetFormat: string;
  targetQuality: string;
  isFormatOnly: boolean;
  activeThreads: number;
}

export async function runFFmpegConversion({
  ffmpeg,
  activeFile,
  targetFormat,
  targetQuality,
  isFormatOnly,
  activeThreads,
}: ConversionParams) {
  const inputExtMatch = activeFile.name.match(/\.([a-zA-Z0-9]+)$/);
  const inputExt = inputExtMatch ? inputExtMatch[1].toLowerCase() : 'tmp';
  const inputName = `input_media_${Date.now()}.${inputExt}`;
  
  const ext = targetFormat.toLowerCase();
  const outputName = `output_media_${Date.now()}.${ext}`;
  
  await ffmpeg.writeFile(inputName, await fetchFile(activeFile.file));
  
  const threads = activeThreads.toString();
  const args = buildFFmpegArgs(inputName, outputName, {
    type: activeFile.type, targetFormat, targetQuality, isFormatOnly, threads
  });
  
  let exitCode = await ffmpeg.exec(args);
  
  if (exitCode !== 0 && isFormatOnly) {
     console.warn("Stream copy failed. Falling back to re-encoding...");
     const fallbackArgs = buildFallbackFFmpegArgs(inputName, outputName, {
       type: activeFile.type, targetFormat, targetQuality, threads
     });
     exitCode = await ffmpeg.exec(fallbackArgs);
  }
  
  if (exitCode !== 0) throw new Error("FFmpeg execution failed");
  
  const data = await ffmpeg.readFile(outputName) as Uint8Array;
  const size = formatFileSize(data.length);
  const sizeBytes = data.length;

  const mimeType = getMimeType(activeFile.type, ext);
  const url = URL.createObjectURL(new Blob([data as unknown as BlobPart], { type: mimeType }));
  
  return { url, size, sizeBytes, inputName, outputName };
}
