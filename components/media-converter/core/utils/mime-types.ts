import { MediaType } from '../types';

/**
 * Get the proper MIME type for a given media category and output file extension.
 * 
 * @param mediaType The category of media ('video', 'audio', or 'image')
 * @param ext The output file extension (e.g., 'mp4', 'mp3', 'jpg', 'jpeg', 'png', etc.)
 * @returns The MIME type string
 */
export function getMimeType(mediaType: MediaType, ext: string): string {
  const normalizedExt = ext.toLowerCase();
  
  if (mediaType === 'video') {
    if (normalizedExt === 'mkv') {
      return 'video/x-matroska';
    }
    return `video/${normalizedExt}`;
  }
  
  if (mediaType === 'image') {
    if (normalizedExt === 'jpg' || normalizedExt === 'jpeg') {
      return 'image/jpeg';
    }
    return `image/${normalizedExt}`;
  }
  
  // Audio files
  if (normalizedExt === 'mp3') {
    return 'audio/mpeg';
  }
  if (normalizedExt === 'm4a') {
    return 'audio/mp4';
  }
  if (normalizedExt === 'wav') {
    return 'audio/wav';
  }
  return `audio/${normalizedExt}`;
}
