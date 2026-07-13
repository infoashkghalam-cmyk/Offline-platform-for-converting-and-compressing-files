# Plan 006: Integrated Conversion Error Banner

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Compare current `components/media-converter/hooks/use-media-conversion.ts` and `components/media-converter/views/editor/conversion-progress.tsx` with the excerpts below before proceeding.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: MED
- **Depends on**: none
- **Category**: bug
- **Planned at**: N/A, 2026-07-11

## Why this matters

The Next.js framework guidelines explicitly discourage the use of browser-blocking synchronous APIs such as `window.alert()` inside sandboxed iframe environments, as they can trigger security policy violations or crash. Currently, when local FFmpeg execution fails in `use-media-conversion.ts`, the hook pops up a native `alert('خطا در تبدیل فایل!')`. Replacing this with an integrated, React-state-driven visual error banner inside the conversion progress panel provides a seamless, non-blocking user experience and maintains architectural safety.

## Current state

- `components/media-converter/hooks/use-media-conversion.ts` — Orchestrates conversion. Logs errors and triggers `alert()`.
- `components/media-converter/views/panels/editor-panel.tsx` — Connects hooks to progress controls.
- `components/media-converter/views/editor/conversion-progress.tsx` — Renders conversion progress, downloads, and the static `engineError` banner.

Current alert call in `use-media-conversion.ts:70-75`:
```ts
    } catch (error) {
      console.error(error);
      if (!loader.engineError) {
        alert('خطا در تبدیل فایل!');
      }
    } finally {
```

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Typecheck | `npm run lint`           | exit 0, no errors   |
| Tests     | `npm run test`           | all pass            |

## Scope

**In scope**:
- `components/media-converter/hooks/use-media-conversion.ts`
- `components/media-converter/views/panels/editor-panel.tsx`
- `components/media-converter/views/editor/conversion-progress.tsx`

**Out of scope**:
- Modifications to core loading engines in `use-ffmpeg-loader.ts`.

## Steps

### Step 1: Implement `conversionError` State in the Conversion Hook
Modify `components/media-converter/hooks/use-media-conversion.ts` to add a new `conversionError` state hook.
- Initialize `conversionError` as `string | null` initialized to `null`.
- Clear `conversionError` to `null` at the start of `handleConvert()`.
- In the `catch (error)` block, set `conversionError` with the failure message instead of calling `alert()`.
- Add `conversionError` and a `clearConversionError` handler to the returned object.

Example target code shape in `use-media-conversion.ts`:
```ts
export function useMediaConversion() {
  const loader = useFFmpeg();
  const fileManager = useMediaFile();
  const hardware = useHardwareConfig();
  const [isConverting, setIsConverting] = useState(false);
  const [conversionError, setConversionError] = useState<string | null>(null);

  const handleConvert = async () => {
    // ...
    setIsConverting(true);
    setConversionError(null);
    loader.setProgress(0);
    // ...
    try {
      // ...
    } catch (error: any) {
      console.error(error);
      if (!loader.engineError) {
        setConversionError(error?.message || 'خطا در تبدیل فایل! لطفاً تنظیمات کانتینر یا کیفیت را تغییر دهید و دوباره تلاش کنید.');
      }
    } finally {
      // ...
    }
  };

  const resetStateWithErrors = () => {
    setConversionError(null);
    fileManager.resetState();
  };

  return {
    ...fileManager,
    ...loader,
    hardware,
    isConverting,
    conversionError,
    setConversionError,
    handleConvert,
    resetState: resetStateWithErrors,
  };
}
```

**Verify**: Run `npm run lint` to confirm no syntax or type errors are introduced.

### Step 2: Propagate Error State via EditorPanel
Update `components/media-converter/views/panels/editor-panel.tsx` to receive `conversionError` and `setConversionError` props and pass them into the `ConversionProgress` component.

```tsx
export function EditorPanel({
  activeFile, targetFormat, setTargetFormat, targetQuality, setTargetQuality,
  isFormatOnly, setIsFormatOnly, isConverting, isLoadingEngine, engineError = null, progress, isDone,
  convertedUrl, convertedSize, convertedSizeBytes, handleConvert, resetState,
  hardware, validationWarning = null,
  conversionError = null, setConversionError
}: {
  // ... (Add typings)
  conversionError?: string | null;
  setConversionError?: (err: string | null) => void;
}) {
  // ...
  <ConversionProgress
    isConverting={isConverting} isDone={isDone} isLoadingEngine={isLoadingEngine}
    engineError={engineError} conversionError={conversionError} setConversionError={setConversionError}
    progress={progress} convertedUrl={convertedUrl} convertedSize={convertedSize}
    // ...
  />
}
```

### Step 3: Render the Native Error Banner in ConversionProgress
Modify `components/media-converter/views/editor/conversion-progress.tsx` to support `conversionError` and a button to dismiss or retry.
- Add `conversionError` and `setConversionError` as parameters.
- If `conversionError` is present, display a red-colored warning card styled similarly to `engineError` containing the error text, a "تلاش مجدد" (Retry) button that invokes `handleConvert()`, and a "پاکسازی خطا" (Clear Error) button that sets `conversionError(null)`.

```tsx
export function ConversionProgress({
  isConverting, isDone, isLoadingEngine, engineError = null, conversionError = null, setConversionError, progress, convertedUrl,
  convertedSize, convertedSizeBytes, activeFile, targetFormat, handleConvert,
}: {
  // ... Add props
}) {
  // ...
  return (
    <div className="pt-4 border-t border-white/5">
      {engineError ? (
        // ... Existing engine error banner
      ) : conversionError ? (
        <div className="space-y-4 p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-red-500/20 bg-gradient-to-br from-red-950/25 to-zinc-900/40 backdrop-blur-2xl shadow-[0_8px_32px_rgba(239,68,68,0.1),inset_0_1px_1px_rgba(255,255,255,0.05)] text-right">
          <div className="flex items-start gap-3 text-right">
            <TriangleAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-right">
              <h4 className="text-sm font-bold text-red-200">خطا در پردازش و تبدیل فایل</h4>
              <p className="text-zinc-300 text-xs leading-relaxed">{conversionError}</p>
            </div>
          </div>
          <div className="flex gap-2.5">
            <Button 
              variant="unstyled" 
              onClick={handleConvert} 
              className="flex-1 py-3 rounded-xl bg-gradient-to-br from-red-500/25 to-red-500/10 border border-red-500/30 text-red-200 hover:from-red-500/35 hover:to-red-500/15 hover:text-red-100 active:scale-[0.99] transition-all text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              تلاش مجدد
            </Button>
            {setConversionError && (
              <Button 
                variant="unstyled" 
                onClick={() => setConversionError(null)} 
                className="py-3 px-4 rounded-xl bg-white/[0.02] border border-white/5 text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200 active:scale-[0.99] transition-all text-xs font-medium flex items-center justify-center cursor-pointer"
              >
                پاکسازی خطا
              </Button>
            )}
          </div>
        </div>
      ) : isConverting || isDone ? (
        // ...
```

**Verify**: `npm run lint` → exits 0, no errors.

## Test plan

- Mock a failing FFmpeg conversion by throwing an error inside `handleConvert` and ensure:
  1. No window `alert` is called.
  2. The custom, red conversion error banner appears inline.
  3. Clicking "تلاش مجدد" retriggers `handleConvert`.
  4. Clicking "پاکسازی خطا" clears the banner and returns the user to the starting state cleanly.

## Done criteria

- [ ] Unsafe `window.alert()` call is entirely removed from `use-media-conversion.ts`.
- [ ] No syntax, TypeScript, or React errors are reported by the build.
- [ ] The error banner features full right-to-left layout alignment matching core visual themes.
