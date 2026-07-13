# Plan 012: Correct PNG Transparency Flattening in JPEG Conversion

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md` — unless a reviewer dispatched you and told you they
> maintain the index.
>
> **Drift check (run first)**: Since there is no active git repository, compare the
> "Current state" excerpts against the live code before proceeding; on a
> mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: initial-commit, 2026-07-11

## Why this matters

When converting a transparent PNG to a JPEG, the output should have its alpha channel gracefully flattened onto a white background to avoid ugly default black backgrounds.
The current filtergraph `color=white,scale=iw:ih[bg];[bg][0:v]overlay=shortest=1` fails because `color` is a source filter with no natural width or height, so scaling it with `iw:ih` results in an incorrect fallback canvas size (320x240) instead of the input image size.
By switching to a self-referenced `split`/`drawbox` filtergraph, we can correctly overlay the transparent input onto a solid white background of identical dimensions without layout issues.

## Current state

- Relevant file:
  - `components/media-converter/core/utils/ffmpeg-args/build-image-args.ts` — contains image-related argument builders

Excerpts:
`components/media-converter/core/utils/ffmpeg-args/build-image-args.ts:49-53`
```typescript
      // Beautifully flatten PNG alpha channels onto a white canvas to prevent ugly black backgrounds!
      if (srcExt === 'png') {
        args.push('-vf', 'color=white,scale=iw:ih[bg];[bg][0:v]overlay=shortest=1');
      }
```

`components/media-converter/core/utils/ffmpeg-args/build-image-args.ts:70-75`
```typescript
      // Beautifully flatten PNG alpha channels onto a white canvas to prevent ugly black backgrounds!
      if (srcExt === 'png') {
        args.push('-vf', 'color=white,scale=iw:ih[bg];[bg][0:v]overlay=shortest=1');
      }
```

## Commands you will need

| Purpose   | Command         | Expected on success |
|-----------|-----------------|---------------------|
| Run Tests | `npm run test`  | all pass            |
| Typecheck | `npx tsc --noEmit` | exit 0, no errors   |
| Lint      | `npm run lint`  | exit 0, no errors   |

## Scope

**In scope**:
- `components/media-converter/core/utils/ffmpeg-args/build-image-args.ts`

**Out of scope**:
- Any modifications to video/audio encoder argument builders.

## Steps

### Step 1: Update the PNG flattening argument filter graph

Replace the buggy `-vf` option in both locations within `components/media-converter/core/utils/ffmpeg-args/build-image-args.ts` with a robust split-and-fill filtergraph that automatically matches the dimensions of the input PNG stream.

The new string should be:
`'split[transparent][main];[transparent]drawbox=c=white:t=fill[white];[white][main]overlay=shortest=1'`

**Verify**: Run `npm run test` and check that the unit tests pass successfully.

## Test plan

- Create/edit tests in `components/media-converter/core/utils/ffmpeg-args/build-image-args.test.ts` to assert that for PNG inputs going to JPEG/JPG, the correct `-vf split[transparent]...` argument is outputted instead of the old `color=white` filter.
- Run `npm run test` to verify.

## Done criteria

- [ ] `npx tsc --noEmit` exits with 0 errors
- [ ] `npm run test` passes all tests
- [ ] `components/media-converter/core/utils/ffmpeg-args/build-image-args.ts` does not contain the old `color=white` filter string
- [ ] `plans/README.md` status row is updated

## STOP conditions

- The file contents of `build-image-args.ts` do not match the excerpts.
- The filter graph syntax causes WebAssembly FFmpeg compilation/runtime errors when converting images.

## Maintenance notes

- This ensures image transformations gracefully handle alpha channels. If a dark canvas is ever requested, the `drawbox` color can be changed to black or transparent.
