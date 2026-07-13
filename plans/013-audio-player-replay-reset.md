# Plan 013: Restore Replay Ability for CustomAudioPlayer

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

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: initial-commit, 2026-07-11

## Why this matters

The `CustomAudioPlayer` currently plays audio from a converted file or local preview.
When the audio ends, `onEnded` correctly sets `setIsPlaying(false)`. However, the audio element's `currentTime` remains pinned at `duration` (the end of the file).
When the user clicks the Play/Pause button again, `togglePlay` calls `audioRef.current.play()`. Because `currentTime` is at the end of the file, the audio element immediately ends again, causing the player to get stuck in a state where it appears to be playing but no sound is produced.
By resetting the audio element's `currentTime` and `progress` to `0` when it reaches the end or on click, we restore the ability to replay the track naturally.

## Current state

- Relevant file:
  - `components/media-converter/views/editor/custom-audio-player.tsx` — Custom audio player with custom controls and styled progress seek bar.

Excerpts:
`components/media-converter/views/editor/custom-audio-player.tsx:13-22`
```typescript
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
```

## Commands you will need

| Purpose   | Command         | Expected on success |
|-----------|-----------------|---------------------|
| Typecheck | `npx tsc --noEmit` | exit 0, no errors   |
| Lint      | `npm run lint`  | exit 0, no errors   |

## Scope

**In scope**:
- `components/media-converter/views/editor/custom-audio-player.tsx`

**Out of scope**:
- Media conversion hooks or other visual player components (like video tags).

## Steps

### Step 1: Update togglePlay in CustomAudioPlayer

Modify the play routine in `togglePlay` so that it detects if the audio is at its end, and if so, resets the `currentTime` and `progress` state to `0` before starting playback.

Target code structure:
```typescript
  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        if (audioRef.current.currentTime >= audioRef.current.duration) {
          audioRef.current.currentTime = 0;
          setProgress(0);
        }
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };
```

**Verify**: Typecheck and lint pass without errors.

## Test plan

- Since this is a browser element event loop feature, interactive manual verification in the browser frame is used.
- Load any audio file, play it to completion, and verify that clicking play again correctly replays from the start.

## Done criteria

- [ ] `npx tsc --noEmit` exits 0
- [ ] `npm run lint` exits 0
- [ ] `togglePlay` resets ended track state to `0` prior to calling `.play()`
- [ ] `plans/README.md` status row is updated

## STOP conditions

- The file contents of `custom-audio-player.tsx` do not match the excerpts.
- Adding the check causes runtime audio elements to fail or throw exceptions in React/Next.js environment.

## Maintenance notes

- Replaying state is handled natively by resetting `currentTime` on user-initiated click. This is robust against transient playback halts.
