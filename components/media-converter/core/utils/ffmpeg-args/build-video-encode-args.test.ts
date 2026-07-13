import { describe, it, expect } from 'vitest';
import { buildVideoEncodeArgs } from './build-video-encode-args';

describe('buildVideoEncodeArgs', () => {
  it('should map webm target format correctly with valid quality percentages', () => {
    // 100% quality -> crf should be lowest (highest quality) which is 4
    const args100 = buildVideoEncodeArgs('webm', '100');
    expect(args100).toContain('libvpx');
    expect(args100).toContain('libvorbis');
    expect(args100).toContain('-crf');
    const crfIndex100 = args100.indexOf('-crf');
    expect(args100[crfIndex100 + 1]).toBe('4');

    // 1% quality -> crf should be highest (lowest quality) which is 63
    const args1 = buildVideoEncodeArgs('webm', '1');
    const crfIndex1 = args1.indexOf('-crf');
    expect(args1[crfIndex1 + 1]).toBe('63');
  });

  it('should map mp4/mkv target format correctly with valid quality percentages', () => {
    // 100% quality -> crf should be lowest (highest quality) which is 15
    const args100 = buildVideoEncodeArgs('mp4', '100');
    expect(args100).toContain('libx264');
    const crfIndex100 = args100.indexOf('-crf');
    expect(args100[crfIndex100 + 1]).toBe('15');

    // 1% quality -> crf should be highest (lowest quality) which is 40
    const args1 = buildVideoEncodeArgs('mp4', '1');
    const crfIndex1 = args1.indexOf('-crf');
    expect(args1[crfIndex1 + 1]).toBe('40');
  });

  it('should map named quality values (low, medium, high) to correct percentages', () => {
    const argsLow = buildVideoEncodeArgs('mp4', 'low'); // pct should be 30
    // crf for pct 30 is Math.round(40 - ((30 - 1) / 99) * 25) = Math.round(40 - 7.32) = 33
    const crfIndexLow = argsLow.indexOf('-crf');
    expect(argsLow[crfIndexLow + 1]).toBe('33');

    const argsHigh = buildVideoEncodeArgs('mp4', 'high'); // pct should be 85
    // crf for pct 85 is Math.round(40 - ((85 - 1) / 99) * 25) = Math.round(40 - 21.21) = 19
    const crfIndexHigh = argsHigh.indexOf('-crf');
    expect(argsHigh[crfIndexHigh + 1]).toBe('19');
  });

  it('should fall back to safe defaults when quality is invalid', () => {
    const argsInvalid = buildVideoEncodeArgs('mp4', 'invalid-quality');
    // should treat as default 'high' (pct 85) -> Math.round(40 - ((85 - 1) / 99) * 25) = 19
    const crfIndex = argsInvalid.indexOf('-crf');
    expect(argsInvalid[crfIndex + 1]).toBe('19');
  });
});
