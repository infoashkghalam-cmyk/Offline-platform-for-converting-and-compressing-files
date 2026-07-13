import { MediaType } from '../types';

export interface ValidationResult {
  isValid: boolean;
  error?: string | null;
  warning?: string | null;
  type?: MediaType;
}

// Compile regular expressions statically to avoid compilation overhead on every selection
const VIDEO_EXTENSION_REGEX = /\.(mp4|webm|mkv)(\s+)?$/i;
const AUDIO_EXTENSION_REGEX = /\.(mp3|ogg|flac|wav)(\s+)?$/i;
const IMAGE_EXTENSION_REGEX = /\.(png|jpg|jpeg|webp)(\s+)?$/i;

export function getFileTypeAndValidateBase(
  file: File, 
  activeSection: MediaType | null
): ValidationResult {
  const fileName = file.name;

  const isVideo = VIDEO_EXTENSION_REGEX.test(fileName);
  const isAudio = AUDIO_EXTENSION_REGEX.test(fileName);
  const isImage = IMAGE_EXTENSION_REGEX.test(fileName);

  const type: MediaType = activeSection || (isVideo ? 'video' : isImage ? 'image' : 'audio');

  if (activeSection === 'video' && !isVideo) {
    return { isValid: false, error: 'فرمت فایل پشتیبانی نمی‌شود. لطفا فقط فایل‌های تصویری (ویدئو) با فرمت‌های mp4، webm یا mkv انتخاب کنید.' };
  }
  if (activeSection === 'audio' && !isAudio) {
    return { isValid: false, error: 'فرمت فایل پشتیبانی نمی‌شود. لطفا فقط فایل‌های صوتی با فرمت‌های mp3، ogg، flac یا wav انتخاب کنید.' };
  }
  if (activeSection === 'image' && !isImage) {
    return { isValid: false, error: 'فرمت فایل پشتیبانی نمی‌شود. لطفا فقط فایل‌های عکس با فرمت‌های png، jpg، jpeg یا webp انتخاب کنید.' };
  }
  if (!activeSection && !isVideo && !isAudio && !isImage) {
    return { isValid: false, error: 'فرمت فایل پشتیبانی نمی‌شود.' };
  }
  if (file.size === 0) {
    return { isValid: false, error: 'فایل انتخابی خالی است (اندازه فایل ۰ بایت است).' };
  }

  return { isValid: true, type };
}

export async function validateMediaPlayability(type: MediaType, url: string): Promise<{ isValid: boolean, error?: string }> {
  if (type === 'image') return { isValid: true };

  return new Promise((resolve) => {
    const element = document.createElement(type === 'video' ? 'video' : 'audio');
    let isResolved = false;
    let timeoutId: NodeJS.Timeout | null = null;

    const cleanup = () => {
      element.onloadedmetadata = null;
      element.onerror = null;
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
      // Release hardware resources immediately in modern browser engines
      element.src = '';
      try {
        element.load();
      } catch (e) {
        // Safe check for browser load errors on empty src
      }
    };

    element.onloadedmetadata = () => {
      if (!isResolved) {
        isResolved = true;
        cleanup();
        resolve({ isValid: true });
      }
    };

    element.onerror = () => {
      if (!isResolved) {
        isResolved = true;
        cleanup();
        resolve({ 
          isValid: false, 
          error: 'خطا در بارگذاری یا رمزگشایی متادیتای رسانه.' 
        });
      }
    };

    element.src = url;

    timeoutId = setTimeout(() => {
      if (!isResolved) {
        isResolved = true;
        cleanup();
        resolve({ isValid: true });
      }
    }, 1500);
  });
}

