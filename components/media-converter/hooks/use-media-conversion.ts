import { useState, useCallback } from 'react';
import { useFFmpeg, resetFFmpegProgress } from './use-ffmpeg';
import { useMediaFile } from './use-media-file';
import { useHardwareConfig } from './use-hardware-config';
import { runFFmpegConversion } from './use-media-conversion-runner';

/**
 * Hook to orchestrate the actual media conversion process using FFmpeg.
 */
export function useMediaConversion() {
  const loader = useFFmpeg();
  const fileManager = useMediaFile();
  const hardware = useHardwareConfig();
  const [isConverting, setIsConverting] = useState(false);
  const [conversionError, setConversionError] = useState<string | null>(null);

  const {
    activeFile, targetFormat, targetQuality, isFormatOnly,
    setConvertedUrl, setIsDone, setConvertedSize, setConvertedSizeBytes,
    resetState
  } = fileManager;

  const handleConvert = useCallback(async () => {
    if (!activeFile) return;
    
    setIsConverting(true);
    setConversionError(null);
    resetFFmpegProgress();
    setConvertedUrl(null);
    setConvertedSize(null);
    setConvertedSizeBytes(null);
    
    let currentInputName = '';
    let currentOutputName = '';
    
    try {
      const ffmpeg = await loader.loadFFmpeg();
      
      const result = await runFFmpegConversion({
        ffmpeg,
        activeFile,
        targetFormat,
        targetQuality,
        isFormatOnly,
        activeThreads: hardware.activeThreads,
      });

      currentInputName = result.inputName;
      currentOutputName = result.outputName;

      setConvertedSize(result.size);
      setConvertedSizeBytes(result.sizeBytes);
      setConvertedUrl(result.url);
      setIsDone(true);
    } catch (error) {
      console.error(error);
      if (loader.ffmpegRef.current?.loaded) {
        const errorMessage = error instanceof Error ? error.message : undefined;
        setConversionError(errorMessage || 'خطا در تبدیل فایل! لطفاً تنظیمات کیفیت را تغییر دهید و دوباره تلاش کنید.');
      }
    } finally {
      setIsConverting(false);
      try {
        const ffmpeg = loader.ffmpegRef.current;
        if (ffmpeg) {
          if (currentInputName) await ffmpeg.deleteFile(currentInputName);
          if (currentOutputName) await ffmpeg.deleteFile(currentOutputName);
        }
      } catch (e) { console.warn("Failed to delete temp files", e); }
    }
  }, [
    activeFile, targetFormat, targetQuality, isFormatOnly,
    setConvertedUrl, setIsDone, setConvertedSize, setConvertedSizeBytes,
    loader, hardware.activeThreads
  ]);

  const resetStateWithErrors = useCallback(() => {
    setConversionError(null);
    resetState();
  }, [resetState]);

  return {
    ...fileManager,
    ...loader,
    hardware,
    isConverting,
    conversionError,
    setConversionError,
    handleConvert,
    resetState: resetStateWithErrors,
  };
}
