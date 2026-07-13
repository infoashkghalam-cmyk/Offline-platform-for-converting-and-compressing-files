import { describe, it, expect } from 'vitest';
import { getMimeType } from './mime-types';

describe('getMimeType', () => {
  describe('video files', () => {
    it('should map mkv extension to video/x-matroska', () => {
      expect(getMimeType('video', 'mkv')).toBe('video/x-matroska');
      expect(getMimeType('video', 'MKV')).toBe('video/x-matroska');
    });

    it('should map other video extensions to video/extension', () => {
      expect(getMimeType('video', 'mp4')).toBe('video/mp4');
      expect(getMimeType('video', 'webm')).toBe('video/webm');
      expect(getMimeType('video', 'MP4')).toBe('video/mp4');
    });
  });

  describe('image files', () => {
    it('should map jpg and jpeg extension to image/jpeg', () => {
      expect(getMimeType('image', 'jpg')).toBe('image/jpeg');
      expect(getMimeType('image', 'jpeg')).toBe('image/jpeg');
      expect(getMimeType('image', 'JPG')).toBe('image/jpeg');
      expect(getMimeType('image', 'JPEG')).toBe('image/jpeg');
    });

    it('should map png and webp extension to their respective image mime types', () => {
      expect(getMimeType('image', 'png')).toBe('image/png');
      expect(getMimeType('image', 'webp')).toBe('image/webp');
    });
  });

  describe('audio files', () => {
    it('should map mp3 extension to audio/mpeg', () => {
      expect(getMimeType('audio', 'mp3')).toBe('audio/mpeg');
      expect(getMimeType('audio', 'MP3')).toBe('audio/mpeg');
    });

    it('should map m4a extension to audio/mp4', () => {
      expect(getMimeType('audio', 'm4a')).toBe('audio/mp4');
    });

    it('should map wav extension to audio/wav', () => {
      expect(getMimeType('audio', 'wav')).toBe('audio/wav');
    });

    it('should map other audio extensions to audio/extension', () => {
      expect(getMimeType('audio', 'ogg')).toBe('audio/ogg');
      expect(getMimeType('audio', 'flac')).toBe('audio/flac');
    });
  });
});
