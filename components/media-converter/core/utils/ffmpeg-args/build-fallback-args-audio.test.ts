import { describe, it, expect } from 'vitest';
import { buildFallbackFFmpegArgs } from './build-fallback-args';

describe('buildFallbackFFmpegArgs - audio formats', () => {
  const baseOptions = {
    type: 'audio' as const,
    targetQuality: 'medium',
    threads: '2',
  };

  it('should configure mp3 fallback with 320k bitrate', () => {
    const args = buildFallbackFFmpegArgs('input.wav', 'output.mp3', {
      ...baseOptions,
      targetFormat: 'mp3',
    });
    expect(args).toContain('-vn');
    expect(args).toContain('libmp3lame');
    expect(args).toContain('320k');
  });

  it('should configure ogg fallback with 320k bitrate', () => {
    const args = buildFallbackFFmpegArgs('input.wav', 'output.ogg', {
      ...baseOptions,
      targetFormat: 'ogg',
    });
    expect(args).toContain('libvorbis');
    expect(args).toContain('320k');
  });

  it('should configure m4a/aac fallback with 320k bitrate', () => {
    const args = buildFallbackFFmpegArgs('input.wav', 'output.m4a', {
      ...baseOptions,
      targetFormat: 'm4a',
    });
    expect(args).toContain('aac');
    expect(args).toContain('320k');
  });

  it('should configure flac fallback', () => {
    const args = buildFallbackFFmpegArgs('input.wav', 'output.flac', {
      ...baseOptions,
      targetFormat: 'flac',
    });
    expect(args).toContain('flac');
    expect(args).not.toContain('320k');
  });

  it('should configure wav fallback', () => {
    const args = buildFallbackFFmpegArgs('input.wav', 'output.wav', {
      ...baseOptions,
      targetFormat: 'wav',
    });
    expect(args).toContain('pcm_s16le');
  });
});
