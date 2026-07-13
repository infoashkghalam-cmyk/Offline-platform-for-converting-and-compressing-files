# Plan 007: Standardize Media Output MIME Types

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Compare current `components/media-converter/core/utils/mime-types.ts` with the code below before proceeding.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: N/A, 2026-07-11

## Why this matters

The MIME-type mapping utility `mime-types.ts` is responsible for setting correct Content-Type headings on conversion blobs so browsers understand how to download, play, and store generated files. Currently, Matroska video conversions (.mkv) return a non-standard `video/mkv` instead of `video/x-matroska`, and `.m4a` audio files return `audio/m4a` instead of standard `audio/mp4` or `audio/x-m4a`. Standardizing these types ensures robust, cross-browser compatibility and avoids download bugs or corrupt download handlers.

## Current state

- `components/media-converter/core/utils/mime-types.ts` — Contains MIME-type mappings.

Excerpts from `components/media-converter/core/utils/mime-types.ts:10-29`:
```ts
export function getMimeType(mediaType: MediaType, ext: string): string {
  const normalizedExt = ext.toLowerCase();
  
  if (mediaType === 'video') {
    return `video/${normalizedExt}`;
  }
  
  if (mediaType === 'image') {
    if (normalizedExt === 'jpg' || normalizedExt === 'jpeg') {
      return 'image/jpeg';
    }
    return `image/${normalizedExt}`;
  }
  
  // Audio files
  if (normalizedExt === 'mp3') {
    return 'audio/mpeg';
  }
  return `audio/${normalizedExt}`;
}
```

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Typecheck | `npm run lint`           | exit 0, no errors   |
| Tests     | `npm run test`           | all pass            |

## Scope

**In scope**:
- `components/media-converter/core/utils/mime-types.ts`

**Out of scope**:
- Changes to the validation routine inside `file-validation.ts`.

## Steps

### Step 1: Support Standardized Matroska and M4A MIME types
Edit `components/media-converter/core/utils/mime-types.ts` to return standard media MIME-types for `mkv`, `m4a`, and other formats correctly.

```ts
import { MediaType } from '../types';

/**
 * Get the proper MIME type for a given media category and output file extension.
 * 
 * @param mediaType The category of media ('video', 'audio', or 'image')
 * @param ext The output file extension (e.g., 'mp4', 'mp3', 'jpg', 'jpeg', 'png', etc.)
 * @returns The MIME type string
 */
export function getMimeType(mediaType: MediaType, ext: string): string {
  const normalizedExt = ext.toLowerCase();
  
  if (mediaType === 'video') {
    if (normalizedExt === 'mkv') {
      return 'video/x-matroska';
    }
    return `video/${normalizedExt}`;
  }
  
  if (mediaType === 'image') {
    if (normalizedExt === 'jpg' || normalizedExt === 'jpeg') {
      return 'image/jpeg';
    }
    return `image/${normalizedExt}`;
  }
  
  // Audio files
  if (normalizedExt === 'mp3') {
    return 'audio/mpeg';
  }
  if (normalizedExt === 'm4a') {
    return 'audio/mp4';
  }
  if (normalizedExt === 'wav') {
    return 'audio/wav';
  }
  return `audio/${normalizedExt}`;
}
```

**Verify**: `npm run lint` → exit 0, no errors.

## Test plan

- Ensure that any existing unit tests involving MIME mappings are updated or verify that they pass without modification.

## Done criteria

- [ ] `getMimeType('video', 'mkv')` returns `video/x-matroska`.
- [ ] `getMimeType('audio', 'm4a')` returns `audio/mp4`.
- [ ] Linter is completely green.
- [ ] `npm run test` is completely green.
