# Plan 001: FFmpeg Loader Resilience & Error Handling

> **Executor instructions**: Follow this plan step by step. Run every verification command and confirm the expected result before moving to the next step. If anything in the "STOP conditions" section occurs, stop and report — do not improvise. When done, update the status row for this plan in `plans/README.md`.
>
> **Drift check (run first)**: Since this is a non-git environment, check file modifications against the `Planned at` timestamp. If any in-scope file changed since this plan was written, compare the "Current state" excerpts against the live code before proceeding.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: bug
- **Planned at**: 2026-07-11

## Why this matters

Currently, if loading the external FFmpeg WebAssembly binaries from the CDN fails (e.g. offline status, CORS block, or unpkg download timeout), the promise catches the error, logs it, but returns the uninitialized/unloaded `ffmpeg` instance anyway. This leads to silent failures or cryptic crashes (e.g., `Cannot read properties of undefined` on `writeFile`) downstream. There is also no way for the UI to display a clear error message or offer a retry button. This plan introduces explicit error state tracking to `useFFmpegLoader` and displays a user-friendly error state with retry support in the UI.

## Current state

- **In-Scope Files**:
  - `/components/media-converter/hooks/use-ffmpeg-loader.ts` — contains the loader function.
  - `/components/media-converter/hooks/use-media-conversion.ts` — consumes the loader.
  - `/components/media-converter/views/panels/editor-panel.tsx` — layout panel where conversion progress is initiated.
  - `/components/media-converter/views/editor/conversion-progress.tsx` — displays loading and conversion state.

### Code Snippets

`/components/media-converter/hooks/use-ffmpeg-loader.ts` (Lines 66-76):
```ts
    loadPromiseRef.current = (async () => {
      try {
        await ffmpeg.load({
          coreURL: await fetchWithCache(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await fetchWithCache(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        });
      } catch (e) {
        console.error("Failed to load FFmpeg", e);
      }
      return ffmpeg;
    })();
```

`/components/media-converter/hooks/use-media-conversion.ts` (Lines 34-41):
```ts
    try {
      const ffmpeg = await loader.loadFFmpeg();
      inputName = `input_${activeFile.name.replace(/\s+/g, '_')}`;
      const ext = targetFormat.toLowerCase();
      outputName = `output.${ext}`;
      
      await ffmpeg.writeFile(inputName, await fetchFile(activeFile.file));
```

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Typecheck | `npm run lint`           | exit 0, no errors   |
| Build     | `npm run build`          | exit 0, no errors   |

## Scope

**In scope**:
- `/components/media-converter/hooks/use-ffmpeg-loader.ts`
- `/components/media-converter/hooks/use-media-conversion.ts`
- `/components/media-converter/views/editor/conversion-progress.tsx`

**Out of scope**:
- Direct network configuration changes or changing the CDN host URL (keep `unpkg.com` for compatibility unless local self-hosting is explicitly requested).

## Steps

### Step 1: Add error state to `useFFmpegLoader` and propagate failures
Modify `/components/media-converter/hooks/use-ffmpeg-loader.ts` to add an `error` state variable (`engineError: string | null`) and throw/reject the load promise if loader fails, so that it can be captured by callers.

1. Add `const [engineError, setEngineError] = useState<string | null>(null);`
2. Update `loadFFmpeg` to reset `setEngineError(null)` on start.
3. Inside the inner `loadPromiseRef` async task, if loading fails, set `setEngineError("خطا در دانلود یا بارگذاری موتور پردازش. لطفا اتصال اینترنت خود را بررسی کنید.")` and throw/propagate the error instead of returning a broken `ffmpeg` instance.
4. Export `engineError` from the hook.

**Verify**: Run `npm run lint` and verify compilation passes.

### Step 2: Bubble errors in `useMediaConversion`
Update `/components/media-converter/hooks/use-media-conversion.ts` to check if `loader.engineError` is set, or catch thrown errors during `loadFFmpeg()` execution, and set a clean conversion-level error state instead of falling back to raw alerts.

**Verify**: Run `npm run lint` and verify typechecking passes.

### Step 3: Display loader failures with retry action in the Progress View
Update `/components/media-converter/views/editor/conversion-progress.tsx` to handle `engineError` gracefully. If there is a loading error, display a clean alert message in Persian advising the user to check their connection, and provide a "تلاش مجدد" (Retry) button that triggers `loadFFmpeg()` again.

**Verify**: Run `npm run build` to ensure the entire application compiles.

## Done criteria

- [ ] `npm run lint` exits with 0.
- [ ] `npm run build` exits with 0.
- [ ] `useFFmpegLoader` exports `engineError`.
- [ ] Errors during loading are captured and don't lead to `TypeError` or downstream crash.

## STOP conditions

- If `caches.open` fails in private browsing/incognito mode, do not fail. Ensure the fallback to `toBlobURL` is preserved and functional.

## Maintenance notes

- Any future migration to local self-hosted WASM binaries (under `/public`) should verify that `engineError` states are updated if static URLs resolve to 404s.
