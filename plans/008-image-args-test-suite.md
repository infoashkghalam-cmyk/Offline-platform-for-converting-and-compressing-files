# Plan 008: Image Argument Builder Test Suite

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Verify that `/components/media-converter/core/utils/ffmpeg-args/build-image-args.ts` exists and matches the expected logic before proceeding.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/004-test-suite-vitest.md
- **Category**: tests
- **Planned at**: N/A, 2026-07-11

## Why this matters

The application features unit testing baselines for audio and video argument construction (`build-audio-encode-args.test.ts` and `build-video-encode-args.test.ts`), but has no test coverage for the complex branching logic inside the image argument builder (`build-image-args.ts`). Writing comprehensive test coverage prevents regressions as quality settings, alpha channel flattening, and webp compression variables evolve.

## Current state

- `components/media-converter/core/utils/ffmpeg-args/build-image-args.ts` — Contains the image parameter building logic.

No test file currently exists.

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Run tests | `npm run test`           | exit 0, all pass    |

## Scope

**In scope**:
- `/components/media-converter/core/utils/ffmpeg-args/build-image-args.test.ts` (create)

**Out of scope**:
- Changes to other existing test suites.

## Steps

### Step 1: Create the build-image-args.test.ts File
Create the test file `/components/media-converter/core/utils/ffmpeg-args/build-image-args.test.ts` using `vitest`. Match the structure and imports used in `build-audio-encode-args.test.ts` or `build-video-encode-args.test.ts`.

Include tests for:
1. WebP Lossy quality slider conversions.
2. PNG compression level mapping.
3. JPG quality percentage parameter mapping (`-q:v` range 1 to 31).
4. PNG alpha channel canvas flattening overlay when converting to JPEG/JPG.
5. High-fidelity visually lossless / formatOnly presets (`-preset drawing` and `-preset photo`).

```typescript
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
    expect(args).toContain('color=white,scale=iw:ih[bg];[bg][0:v]overlay=shortest=1');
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
```

**Verify**: `npm run test` → exit 0, all tests pass.

## Done criteria

- [ ] `/components/media-converter/core/utils/ffmpeg-args/build-image-args.test.ts` exists and compiles perfectly.
- [ ] Running `npm run test` succeeds, with the 5 new tests passing perfectly.
