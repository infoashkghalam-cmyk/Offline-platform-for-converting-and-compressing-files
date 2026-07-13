import { describe, it, expect } from 'vitest';
import { buildAudioEncodeArgs } from './build-audio-encode-args';

describe('buildAudioEncodeArgs', () => {
  it('should map mp3 codec and bitrate correctly', () => {
    const args = buildAudioEncodeArgs('mp3', '128k');
    expect(args).toContain('-vn');
    expect(args).toContain('-codec:a');
    expect(args).toContain('libmp3lame');
    expect(args).toContain('-b:a');
    expect(args).toContain('128k');
  });

  it('should map ogg codec and bitrate correctly', () => {
    const args = buildAudioEncodeArgs('ogg', '256k');
    expect(args).toContain('-codec:a');
    expect(args).toContain('libvorbis');
    expect(args).toContain('-b:a');
    expect(args).toContain('256k');
  });

  it('should map aac/m4a codec and bitrate correctly', () => {
    const args = buildAudioEncodeArgs('aac', '320k');
    expect(args).toContain('-codec:a');
    expect(args).toContain('aac');
    expect(args).toContain('-b:a');
    expect(args).toContain('320k');
  });

  it('should map flac codec without specific bitrate', () => {
    const args = buildAudioEncodeArgs('flac', '320k');
    expect(args).toContain('-codec:a');
    expect(args).toContain('flac');
    expect(args).not.toContain('-b:a');
  });

  it('should map wav to pcm_s16le without specific bitrate', () => {
    const args = buildAudioEncodeArgs('wav', '320k');
    expect(args).toContain('-codec:a');
    expect(args).toContain('pcm_s16le');
    expect(args).not.toContain('-b:a');
  });

  it('should fallback to 192k if quality is not in list', () => {
    const args = buildAudioEncodeArgs('mp3', 'invalid-quality');
    expect(args).toContain('192k');
  });
});
