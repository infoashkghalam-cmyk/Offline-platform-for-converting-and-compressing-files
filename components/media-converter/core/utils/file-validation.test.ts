import { describe, it, expect, vi } from 'vitest';
import { getFileTypeAndValidateBase, validateMediaPlayability } from './file-validation';

describe('getFileTypeAndValidateBase', () => {
  it('should validate standard video files in video section', () => {
    const file = new File([new ArrayBuffer(100)], 'test.mp4', { type: 'video/mp4' });
    const result = getFileTypeAndValidateBase(file, 'video');
    expect(result.isValid).toBe(true);
    expect(result.type).toBe('video');
  });

  it('should reject invalid extension files in video section with proper Persian message', () => {
    const file = new File([new ArrayBuffer(100)], 'test.mp3', { type: 'audio/mp3' });
    const result = getFileTypeAndValidateBase(file, 'video');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('لطفا فقط فایل‌های تصویری');
  });

  it('should validate standard audio files in audio section', () => {
    const file = new File([new ArrayBuffer(100)], 'test.wav', { type: 'audio/wav' });
    const result = getFileTypeAndValidateBase(file, 'audio');
    expect(result.isValid).toBe(true);
    expect(result.type).toBe('audio');
  });

  it('should reject invalid extension files in audio section with proper Persian message', () => {
    const file = new File([new ArrayBuffer(100)], 'test.png', { type: 'image/png' });
    const result = getFileTypeAndValidateBase(file, 'audio');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('لطفا فقط فایل‌های صوتی');
  });

  it('should validate standard image files in image section', () => {
    const file = new File([new ArrayBuffer(100)], 'test.jpg', { type: 'image/jpeg' });
    const result = getFileTypeAndValidateBase(file, 'image');
    expect(result.isValid).toBe(true);
    expect(result.type).toBe('image');
  });

  it('should reject invalid extension files in image section with proper Persian message', () => {
    const file = new File([new ArrayBuffer(100)], 'test.mp4', { type: 'video/mp4' });
    const result = getFileTypeAndValidateBase(file, 'image');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('لطفا فقط فایل‌های عکس');
  });

  it('should reject empty files (0 bytes)', () => {
    const file = new File([], 'empty.mp4', { type: 'video/mp4' });
    const result = getFileTypeAndValidateBase(file, 'video');
    expect(result.isValid).toBe(false);
    expect(result.error).toContain('اندازه فایل ۰ بایت است');
  });
});

describe('validateMediaPlayability', () => {
  it('should instantly return valid for image types without element checks', async () => {
    const result = await validateMediaPlayability('image', 'blob:http://localhost/test');
    expect(result.isValid).toBe(true);
  });
});
