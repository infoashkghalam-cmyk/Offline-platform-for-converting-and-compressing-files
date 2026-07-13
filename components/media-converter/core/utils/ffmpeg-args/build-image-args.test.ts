import { describe, it, expect } from 'vitest';
import { buildImageArgs } from './build-image-args';

describe('buildImageArgs', () => {
  it('should build correct parameters for lossy WebP encoding with quality sliders', () => {
    const args = buildImageArgs('webp', '80', false, 'jpg');
    expect(args).toContain('-lossless');
    expect(args).toContain('0');
    expect(args).toContain('-q:v');
    expect(args).toContain('80');
    expect(args).toContain('-preset');
    expect(args).toContain('photo');
  });

  it('should use drawing preset when converting PNG to WebP', () => {
    const args = buildImageArgs('webp', '85', false, 'png');
    expect(args).toContain('-preset');
    expect(args).toContain('drawing');
  });

  it('should map compression levels correctly for PNG based on quality', () => {
    const lowQualityArgs = buildImageArgs('png', '30');
    expect(lowQualityArgs).toContain('-compression_level');
    expect(lowQualityArgs).toContain('3');

    const highQualityArgs = buildImageArgs('png', '90');
    expect(highQualityArgs).toContain('-compression_level');
    expect(highQualityArgs).toContain('6');
  });

  it('should flatten transparent PNG alpha channels onto a white canvas when converting to JPEG', () => {
    const args = buildImageArgs('jpeg', '90', false, 'png');
    expect(args).toContain('-vf');
    expect(args).toContain('split[transparent][main];[transparent]drawbox=c=white:t=fill[white];[white][main]overlay=shortest=1');
  });

  it('should use progressive encoding and optimal huffman tables for JPEG formatOnly conversions', () => {
    const args = buildImageArgs('jpeg', '100', true, 'jpg');
    expect(args).toContain('-progressive');
    expect(args).toContain('1');
    expect(args).toContain('-huffman');
    expect(args).toContain('optimal');
    expect(args).toContain('-q:v');
    expect(args).toContain('1');
  });
});
