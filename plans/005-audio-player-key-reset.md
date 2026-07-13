# Plan 005: CustomAudioPlayer Key Reset

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Compare current `components/media-converter/views/editor/media-preview.tsx` with the code below. If any file changed, compare live code before proceeding.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: N/A, 2026-07-11

## Why this matters

The `CustomAudioPlayer` component maintains internal playback states (`isPlaying`, `progress`, `duration`, `currentTime`). Currently, when a user uploads/converts an audio file and then selects a different file, the `CustomAudioPlayer` stays mounted and simply receives a new `src` URL prop. Because there is no key-based component reset or state hook watching `src` changes, the audio player retains stale visual progress and incorrect active durations from the previous track, causing serious UI/UX mismatch.

## Current state

- `components/media-converter/views/editor/media-preview.tsx` — Renders `CustomAudioPlayer` for audio media previews.

Excerpts from `components/media-converter/views/editor/media-preview.tsx:40-49`:
```tsx
        {isVideo ? (
          <video src={activeFile.url} controls className="w-full max-h-[350px] object-contain rounded-xl bg-black/40" />
        ) : isImage ? (
          <img src={activeFile.url} alt={activeFile.name} className="w-full max-h-[350px] object-contain rounded-xl" />
        ) : (
          <div className="p-8 w-full flex items-center justify-center">
            <CustomAudioPlayer src={activeFile.url} />
          </div>
        )}
```

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Typecheck | `npm run lint`           | exit 0, no errors   |
| Tests     | `npm run test`           | all pass            |

## Scope

**In scope**:
- `components/media-converter/views/editor/media-preview.tsx`

**Out of scope**:
- Modifications to `CustomAudioPlayer` component internal styles.

## Steps

### Step 1: Bind React Key to CustomAudioPlayer
Modify `components/media-converter/views/editor/media-preview.tsx` to pass the `src` URL as a `key` prop when instantiating `<CustomAudioPlayer>`. This forces React to unmount the old player and cleanly instantiate a new player with fresh states whenever the audio file/source changes.

```tsx
        ) : (
          <div className="p-8 w-full flex items-center justify-center">
            <CustomAudioPlayer key={activeFile.url} src={activeFile.url} />
          </div>
        )}
```

**Verify**: `npm run lint` → exit 0, no errors.

## Test plan

- Perform manual verification:
  1. Upload an audio file.
  2. Play the file to advance progress.
  3. Upload another audio file.
  4. Ensure the custom audio player's progress and playing states reset to zero and pause respectively.

## Done criteria

- [ ] `npm run lint` exits with 0 errors.
- [ ] `CustomAudioPlayer` receives `key={activeFile.url}` in `media-preview.tsx`.

## STOP conditions

- If `media-preview.tsx` structure differs significantly from the current excerpt.
