import { useState, useRef, useCallback } from 'react';
import { FileDetails, MediaType } from '../core/types';
import { formatFileSize } from '../core/utils';
import { getFileTypeAndValidateBase, validateMediaPlayability } from '../core/utils/file-validation';
import { useMediaFileUrls } from './use-media-file-urls';

export function useMediaFile() {
  const [activeSection, setActiveSection] = useState<MediaType | null>(null);
  const [activeFile, setActiveFile] = useState<FileDetails | null>(null);
  const [targetFormat, setTargetFormat] = useState<string>('');
  const [targetQuality, setTargetQuality] = useState<string>('85');
  const [isFormatOnly, setIsFormatOnly] = useState<boolean>(false);
  const [isDone, setIsDone] = useState(false);
  const [convertedUrl, setConvertedUrl] = useState<string | null>(null);
  const [convertedSize, setConvertedSize] = useState<string | null>(null);
  const [convertedSizeBytes, setConvertedSizeBytes] = useState<number | null>(null);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [validationWarning, setValidationWarning] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync and revoke active / converted URLs
  useMediaFileUrls(activeFile?.url, convertedUrl);

  const processFile = useCallback(async (file: File) => {
    setValidationError(null); setValidationWarning(null); setIsValidating(true);
    const baseVal = getFileTypeAndValidateBase(file, activeSection);
    
    if (!baseVal.isValid || !baseVal.type) {
      setValidationError(baseVal.error || 'فرمت نامعتبر است.');
      setIsValidating(false);
      return;
    }
    const type = baseVal.type;
    const tempUrl = URL.createObjectURL(file);

    try {
      const playability = await validateMediaPlayability(type, tempUrl);
      if (!playability.isValid) {
        setValidationWarning('این فایل به دلیل محدودیت‌های کدک یا ساختار در مرورگر قابل پخش نیست؛ اما هسته FFmpeg آماده تبدیل کامل آن به فرمت دلخواه شماست.');
      }
    } catch (e) { console.error(e); }

    setActiveFile({ file, type, name: file.name, size: formatFileSize(file.size), url: tempUrl });
    setTargetFormat(type === 'video' ? 'MP4' : type === 'image' ? 'JPEG' : 'MP3');
    setTargetQuality(type === 'video' || type === 'image' ? '85' : '192k');
    setIsFormatOnly(false); setIsDone(false); setConvertedUrl(null); setIsValidating(false);
  }, [activeSection]);

  const clearConvertedState = useCallback(() => {
    if (isDone) {
      setIsDone(false);
      setConvertedUrl(null);
      setConvertedSize(null);
      setConvertedSizeBytes(null);
    }
  }, [isDone]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) processFile(e.target.files[0]);
  }, [processFile]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
  }, [processFile]);

  const updateTargetFormat = useCallback((f: string) => { setTargetFormat(f); clearConvertedState(); }, [clearConvertedState]);
  const updateTargetQuality = useCallback((q: string) => { setTargetQuality(q); clearConvertedState(); }, [clearConvertedState]);
  const updateIsFormatOnly = useCallback((fo: boolean) => { setIsFormatOnly(fo); clearConvertedState(); }, [clearConvertedState]);

  const resetState = useCallback(() => {
    setActiveFile(null); setIsDone(false); setConvertedUrl(null);
    setConvertedSize(null); setConvertedSizeBytes(null); setIsFormatOnly(false);
    setValidationError(null); setValidationWarning(null); setIsValidating(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, []);

  return {
    activeSection, setActiveSection, activeFile, targetFormat, setTargetFormat: updateTargetFormat, targetQuality,
    setTargetQuality: updateTargetQuality, isFormatOnly, setIsFormatOnly: updateIsFormatOnly, isDone, setIsDone, convertedUrl,
    setConvertedUrl, convertedSize, setTargetFormatRaw: setTargetFormat, setConvertedSize, convertedSizeBytes, setConvertedSizeBytes,
    fileInputRef, handleFileSelect, handleDrop, resetState, isValidating, validationError,
    validationWarning, setValidationError, setValidationWarning,
  };
}
