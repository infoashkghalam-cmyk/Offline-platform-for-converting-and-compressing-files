import { describe, it, expect } from 'vitest';
import { formatFileSize } from './utils';

describe('formatFileSize', () => {
  it('should format 0 bytes correctly', () => {
    expect(formatFileSize(0)).toBe('0 Bytes');
  });

  it('should format small byte sizes correctly', () => {
    expect(formatFileSize(100)).toBe('100 Bytes');
    expect(formatFileSize(512)).toBe('512 Bytes');
  });

  it('should format kilobytes correctly', () => {
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1536)).toBe('1.5 KB');
    expect(formatFileSize(1024 * 100)).toBe('100 KB');
  });

  it('should format megabytes correctly', () => {
    expect(formatFileSize(1024 * 1024)).toBe('1 MB');
    expect(formatFileSize(1.25 * 1024 * 1024)).toBe('1.25 MB');
    expect(formatFileSize(1024 * 1024 * 10.5)).toBe('10.5 MB');
  });

  it('should format gigabytes correctly', () => {
    expect(formatFileSize(1024 * 1024 * 1024)).toBe('1 GB');
    expect(formatFileSize(5.75 * 1024 * 1024 * 1024)).toBe('5.75 GB');
  });
});
