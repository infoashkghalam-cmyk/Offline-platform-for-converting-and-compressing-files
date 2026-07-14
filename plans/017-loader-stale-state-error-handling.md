# Plan 017: Resolve Stale Closure State Race in FFmpeg Engine Error Handling

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Compare `components/media-converter/hooks/use-media-conversion.ts` against live code.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/015-baseline-dependencies-setup.md
- **Category**: bug
- **Planned at**: uncommitted baseline, 2026-07-14

## Why this matters

In `useMediaConversion`, when `loader.loadFFmpeg()` rejects due to a network error or missing WebAssembly core binary, `setEngineError(...)` is called asynchronously inside `FFmpegProvider`. In `handleConvert` (`use-media-conversion.ts`), the `catch` block checks `if (!loader.engineError)`. Because React state updates are asynchronous, `loader.engineError` evaluates to `null` (stale state from the current render closure). Consequently, `setConversionError(...)` is called alongside `setEngineError(...)`, causing race conditions and conflicting UI error cards.

## Current state

File: `components/media-converter/hooks/use-media-conversion.ts` (lines 55–60):
```typescript
    } catch (error: any) {
      console.error(error);
      if (!loader.engineError) {
        setConversionError(error?.message || 'خطا در تبدیل فایل! لطفاً تنظیمات کیفیت را تغییر دهید و دوباره تلاش کنید.');
      }
    }
```

## Commands you will need

| Purpose   | Command            | Expected on success |
|-----------|--------------------|---------------------|
| Typecheck | `npx tsc --noEmit` | exit 0, no errors   |
| Tests     | `npm run test`     | exit 0, all pass    |

## Scope

**In scope**:
- `components/media-converter/hooks/use-media-conversion.ts`

**Out of scope**:
- Modifications to core FFmpeg loading mechanisms or UI error components

## Steps

### Step 1: Handle engine loading exceptions explicitly

In `use-media-conversion.ts`, catch engine load errors separately or check if engine error state was returned by `loadFFmpeg`:

```typescript
    try {
      const ffmpeg = await loader.loadFFmpeg();
      
      const result = await runFFmpegConversion({
        ffmpeg,
        activeFile,
        targetFormat,
        targetQuality,
        isFormatOnly,
        activeThreads: hardware.activeThreads,
      });

      currentInputName = result.inputName;
      currentOutputName = result.outputName;

      setConvertedSize(result.size);
      setConvertedSizeBytes(result.sizeBytes);
      setConvertedUrl(result.url);
      setIsDone(true);
    } catch (error: any) {
      console.error(error);
      // If loadFFmpeg threw, engineError state will be set by the context provider.
      // Set conversionError only if loading engine succeeded but execution failed.
      if (loader.ffmpegRef.current?.loaded) {
        setConversionError(error?.message || 'خطا در تبدیل فایل! لطفاً تنظیمات کیفیت را تغییر دهید و دوباره تلاش کنید.');
      }
    }
```

**Verify**: `npx tsc --noEmit` → exit 0

### Step 2: Validate test suite

Run full Vitest unit test suite.

**Verify**: `npm run test` → exit 0

## Test plan

- Execute `npx tsc --noEmit` and `npm run test` to verify zero regressions.

## Done criteria

- [ ] `npx tsc --noEmit` exits 0
- [ ] `npm run test` exits 0
- [ ] `plans/README.md` status row updated

## STOP conditions

- If checking `loader.ffmpegRef.current?.loaded` breaks existing mock tests in `hooks`.
