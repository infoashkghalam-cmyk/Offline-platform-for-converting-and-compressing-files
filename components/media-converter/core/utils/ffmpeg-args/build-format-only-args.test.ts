import { describe, it, expect } from 'vitest';
import { buildFormatOnlyArgs } from './build-format-only-args';

describe('buildFormatOnlyArgs', () => {
  describe('video format conversion', () => {
    it('should configure webm format-only args', () => {
      const args = buildFormatOnlyArgs('video', 'webm');
      expect(args).toContain('libvpx');
      expect(args).toContain('libvorbis');
      expect(args).toContain('36');
      expect(args).toContain('600k');
      expect(args).toContain('96k');
    });

    it('should configure mp4 format-only args', () => {
      const args = buildFormatOnlyArgs('video', 'mp4');
      expect(args).toContain('libx264');
      expect(args).toContain('yuv420p');
      expect(args).toContain('28');
      expect(args).toContain('96k');
    });

    it('should configure mkv format-only args', () => {
      const args = buildFormatOnlyArgs('video', 'mkv');
      expect(args).toContain('libx264');
    });

    it('should configure avi format-only args', () => {
      const args = buildFormatOnlyArgs('video', 'avi');
      expect(args).toContain('mpeg4');
      expect(args).toContain('libmp3lame');
      expect(args).toContain('7');
      expect(args).toContain('96k');
    });

    it('should configure unsupported formats with default fallback format-only args', () => {
      const args = buildFormatOnlyArgs('video', 'xyz');
      expect(args).toContain('ultrafast');
      expect(args).toContain('28');
    });
  });

  describe('audio format conversion', () => {
    it('should configure mp3 with vn and 128k bitrate', () => {
      const args = buildFormatOnlyArgs('audio', 'mp3');
      expect(args).toContain('-vn');
      expect(args).toContain('libmp3lame');
      expect(args).toContain('128k');
    });

    it('should configure ogg with vn and 128k bitrate', () => {
      const args = buildFormatOnlyArgs('audio', 'ogg');
      expect(args).toContain('libvorbis');
      expect(args).toContain('128k');
    });

    it('should configure m4a/aac with vn and 128k bitrate', () => {
      const args = buildFormatOnlyArgs('audio', 'm4a');
      expect(args).toContain('aac');
      expect(args).toContain('128k');
    });

    it('should configure flac with vn and no specific bitrate', () => {
      const args = buildFormatOnlyArgs('audio', 'flac');
      expect(args).toContain('-vn');
      expect(args).toContain('flac');
      expect(args).not.toContain('128k');
    });

    it('should configure wav with vn and no specific bitrate', () => {
      const args = buildFormatOnlyArgs('audio', 'wav');
      expect(args).toContain('-vn');
      expect(args).toContain('pcm_s16le');
      expect(args).not.toContain('128k');
    });
  });
});
