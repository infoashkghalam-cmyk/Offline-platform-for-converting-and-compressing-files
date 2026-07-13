import { describe, it, expect } from 'vitest';
import { buildFallbackFFmpegArgs } from './build-fallback-args';

describe('buildFallbackFFmpegArgs - general settings', () => {
  it('should force threads to 1 for webm format', () => {
    const args = buildFallbackFFmpegArgs('input.mp4', 'output.webm', {
      type: 'video',
      targetFormat: 'webm',
      targetQuality: 'high',
      threads: '4',
    });
    expect(args).toContain('-threads');
    const threadsIndex = args.indexOf('-threads');
    expect(args[threadsIndex + 1]).toBe('1');
  });

  it('should respect specified threads for non-webm formats', () => {
    const args = buildFallbackFFmpegArgs('input.mp4', 'output.mp4', {
      type: 'video',
      targetFormat: 'mp4',
      targetQuality: 'high',
      threads: '4',
    });
    expect(args).toContain('-threads');
    const threadsIndex = args.indexOf('-threads');
    expect(args[threadsIndex + 1]).toBe('4');
  });

  describe('unsupported default formats', () => {
    it('should fallback to default codec options', () => {
      const args = buildFallbackFFmpegArgs('input.mp4', 'output.xyz', {
        type: 'video',
        targetFormat: 'xyz',
        targetQuality: 'medium',
        threads: '2',
      });
      expect(args).toContain('ultrafast');
      expect(args).toContain('23');
    });
  });
});
