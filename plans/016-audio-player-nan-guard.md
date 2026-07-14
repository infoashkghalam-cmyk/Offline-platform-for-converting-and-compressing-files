# Plan 016: Guard Against Division-by-Zero and NaN Progress in Custom Audio Player

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Compare `components/media-converter/views/editor/custom-audio-player.tsx` against live code.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/015-baseline-dependencies-setup.md
- **Category**: bug
- **Planned at**: uncommitted baseline, 2026-07-14

## Why this matters

In `CustomAudioPlayer`, when an audio file's duration is `0`, uninitialized, or `NaN` (before HTML5 audio metadata has finished loading), calculating progress `(currentTime / duration) * 100` yields `NaN` or `Infinity`. This results in invalid inline CSS rules (`style={{ width: 'NaN%' }}`), which can break progress bar rendering and trigger layout recalculation issues.

## Current state

File: `components/media-converter/views/editor/custom-audio-player.tsx` (lines 28–33):
```typescript
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
      setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
    }
  };
```

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Typecheck | `npx tsc --noEmit`       | exit 0, no errors   |
| Tests     | `npm run test`           | exit 0, all pass    |
| Lint      | `npm run lint`           | exit 0              |

## Scope

**In scope**:
- `components/media-converter/views/editor/custom-audio-player.tsx`

**Out of scope**:
- Any modifications to media preview wrapper or video components

## Steps

### Step 1: Add duration guard check in time update handler

In `components/media-converter/views/editor/custom-audio-player.tsx`, update `handleTimeUpdate` to verify that `duration` is finite and greater than 0 before calculating progress:

```typescript
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const cur = audioRef.current.currentTime || 0;
      const dur = audioRef.current.duration || 0;
      setCurrentTime(cur);
      if (dur > 0 && !isNaN(dur)) {
        setProgress(Math.max(0, Math.min(100, (cur / dur) * 100)));
      } else {
        setProgress(0);
      }
    }
  };
```

**Verify**: `npx tsc --noEmit` → exit 0

### Step 2: Validate with Vitest unit tests

Run unit test suite.

**Verify**: `npm run test` → exit 0

## Test plan

- Verify type safety and regression testing with `npx tsc --noEmit` and `npm run test`.

## Done criteria

- [ ] `npx tsc --noEmit` exits 0
- [ ] `npm run test` exits 0
- [ ] `plans/README.md` status row updated

## STOP conditions

- If modifying `CustomAudioPlayer` introduces TypeScript layout typing conflicts.
