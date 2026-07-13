import { describe, it, expect } from 'vitest';
import { buildFallbackFFmpegArgs } from './build-fallback-args';

describe('buildFallbackFFmpegArgs - video formats', () => {
  describe('webm format', () => {
    const baseWebm = {
      type: 'video' as const,
      targetFormat: 'webm',
      threads: '2',
    };

    it('should apply webm low quality crf and bitrate', () => {
      const args = buildFallbackFFmpegArgs('input.mp4', 'output.webm', {
        ...baseWebm,
        targetQuality: 'low',
      });
      expect(args).toContain('libvpx');
      expect(args).toContain('libvorbis');
      expect(args).toContain('32');
      expect(args).toContain('800k');
    });

    it('should apply webm medium quality crf and bitrate', () => {
      const args = buildFallbackFFmpegArgs('input.mp4', 'output.webm', {
        ...baseWebm,
        targetQuality: 'medium',
      });
      expect(args).toContain('24');
      expect(args).toContain('1.5M');
    });

    it('should apply webm high quality crf and bitrate', () => {
      const args = buildFallbackFFmpegArgs('input.mp4', 'output.webm', {
        ...baseWebm,
        targetQuality: 'high',
      });
      expect(args).toContain('16');
      expect(args).toContain('3M');
    });
  });

  describe('mp4 / mkv format', () => {
    const baseMp4 = {
      type: 'video' as const,
      targetFormat: 'mp4',
      threads: '4',
    };

    it('should apply libx264 with low quality crf', () => {
      const args = buildFallbackFFmpegArgs('input.avi', 'output.mp4', {
        ...baseMp4,
        targetQuality: 'low',
      });
      expect(args).toContain('libx264');
      expect(args).toContain('yuv420p');
      expect(args).toContain('28');
    });

    it('should apply libx264 with medium quality crf', () => {
      const args = buildFallbackFFmpegArgs('input.avi', 'output.mp4', {
        ...baseMp4,
        targetQuality: 'medium',
      });
      expect(args).toContain('23');
    });

    it('should apply libx264 with high quality crf', () => {
      const args = buildFallbackFFmpegArgs('input.avi', 'output.mp4', {
        ...baseMp4,
        targetQuality: 'high',
      });
      expect(args).toContain('18');
    });
  });

  describe('avi format', () => {
    const baseAvi = {
      type: 'video' as const,
      targetFormat: 'avi',
      threads: '4',
    };

    it('should apply avi quality q:v for low quality', () => {
      const args = buildFallbackFFmpegArgs('input.mp4', 'output.avi', {
        ...baseAvi,
        targetQuality: 'low',
      });
      expect(args).toContain('mpeg4');
      expect(args).toContain('libmp3lame');
      expect(args).toContain('9');
    });

    it('should apply avi quality q:v for medium quality', () => {
      const args = buildFallbackFFmpegArgs('input.mp4', 'output.avi', {
        ...baseAvi,
        targetQuality: 'medium',
      });
      expect(args).toContain('5');
    });

    it('should apply avi quality q:v for high quality', () => {
      const args = buildFallbackFFmpegArgs('input.mp4', 'output.avi', {
        ...baseAvi,
        targetQuality: 'high',
      });
      expect(args).toContain('3');
    });
  });
});
