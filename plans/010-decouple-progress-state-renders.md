# Plan 010: Decouple Progress State to Eliminate Full-Tree App Re-renders

> **Executor instructions**: Follow this plan step by step. Run every verification command and confirm the expected result before moving to the next step. If anything in the "STOP conditions" section occurs, stop and report — do not improvise. When done, update the status row for this plan in `plans/README.md`.
>
> **Drift check (run first)**: Compare the "Current state" excerpts against the live code before proceeding; on a mismatch, treat it as a STOP condition.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: perf
- **Planned at**: 2026-07-11

## Why this matters

Currently, the FFmpeg progress event fires up to hundreds of times per second during file transcodes. This progress update is stored in the React state of the global `FFmpegProvider` context. Since the entire application (`MediaConverterContent`) subscribes to this context, every progress update triggers a full-tree React re-render. This forces heavy child components, such as `<video>` or `<audio>` media previews, control panels, and configuration sliders, to constantly re-evaluate and re-render.

On lower-end and memory-constrained mobile devices, this excessive rendering crams the JavaScript main thread, causing severe UI stuttering, frame drops, and in worst-case scenarios, browser tab crashes. This plan completely decouples the highly dynamic progress updates from the React Context, wrapping them in a lightweight publish-subscribe listener mechanism. Only the progress bar view will subscribe to these updates and re-render, reducing overall app re-renders during conversion to near zero.

## Current state

The files in scope:
- `/components/media-converter/hooks/use-ffmpeg-loader.ts` — contains the core provider, contexts, and hook.
- `/components/media-converter/hooks/use-media-conversion.ts` — acts as the main orchestrator hook for the view panel.
- `/components/media-converter/views/panels/editor-panel.tsx` — layout container which forwards props.
- `/components/media-converter/views/editor/conversion-progress.tsx` — displays the progress indicator and download buttons.

### Code Snippets

`/components/media-converter/hooks/use-ffmpeg-loader.ts` (Lines 21-24 & 49-51):
```ts
  const [isLoadingEngine, setIsLoadingEngine] = useState(false);
  const [progress, setProgress] = useState(0);
  const [engineError, setEngineError] = useState<string | null>(null);
...
    ffmpeg.on('progress', ({ progress: prog }) => {
      setProgress(Math.round(prog * 100));
    });
```

`/components/media-converter/hooks/use-media-conversion.ts` (Line 28):
```ts
    loader.setProgress(0);
```

`/components/media-converter/views/editor/conversion-progress.tsx` (Lines 7-14):
```ts
export function ConversionProgress({
  isConverting, isDone, isLoadingEngine, engineError = null, conversionError = null, setConversionError, progress, convertedUrl,
  convertedSize, convertedSizeBytes, activeFile, targetFormat, handleConvert,
}: {
...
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
- `/components/media-converter/views/panels/editor-panel.tsx`
- `/components/media-converter/views/editor/conversion-progress.tsx`

**Out of scope**:
- No changes to hardware thread allocations or core conversion flags.
- No changes to UI styling or styling elements.

## Steps

### Step 1: Implement Lightweight Pub-Sub Listener for Progress in `use-ffmpeg-loader.ts`

Modify `/components/media-converter/hooks/use-ffmpeg-loader.ts` to use a lightweight subscriber pattern for progress events.

1. At the module level of `use-ffmpeg-loader.ts` (outside `FFmpegProvider`), declare a progress listener set and reset helper:
   ```ts
   const progressListeners = new Set<(p: number) => void>();

   export function resetFFmpegProgress() {
     progressListeners.forEach(listener => {
       try { listener(0); } catch (e) { console.error(e); }
     });
   }
   ```
2. Remove the `progress` and `setProgress` React state variables from `FFmpegProvider`.
3. In `loadFFmpeg`, update the progress event registration to notify all active listeners:
   ```ts
   ffmpeg.on('progress', ({ progress: prog }) => {
     const roundedVal = Math.round(prog * 100);
     progressListeners.forEach(listener => {
       try { listener(roundedVal); } catch (e) { console.error(e); }
     });
   });
   ```
4. Define and export the `useFFmpegProgress` custom hook:
   ```ts
   export function useFFmpegProgress() {
     const [progress, setProgress] = useState(0);

     useEffect(() => {
       const handleProgress = (p: number) => setProgress(p);
       progressListeners.add(handleProgress);
       return () => {
         progressListeners.delete(handleProgress);
       };
     }, []);

     return progress;
   }
   ```
5. Remove `progress` and `setProgress` from the `FFmpegContext` type definition, context creator, and value object returned by the provider.

**Verify**: Run `npm run lint` to confirm type definitions match. Some downstream files will fail due to missing context fields; we will fix them in the next steps.

### Step 2: Remove direct Progress context manipulation from `use-media-conversion.ts`

Modify `/components/media-converter/hooks/use-media-conversion.ts` to import and call `resetFFmpegProgress()` when a conversion starts, instead of calling `loader.setProgress(0)`.

1. Import `resetFFmpegProgress` from `./use-ffmpeg-loader`.
2. Inside `handleConvert`, replace `loader.setProgress(0)` with `resetFFmpegProgress()`.
3. In the hook's return statement, remove `...loader` and manually select the fields we need, or ensure we don't expose progress/setProgress from it (since progress is now obtained via the separate hook).

**Verify**: Run `npm run lint`.

### Step 3: Remove Progress props from layout container (`editor-panel.tsx`)

Modify `/components/media-converter/views/panels/editor-panel.tsx` to stop receiving and forwarding `progress` to `ConversionProgress`.

1. Remove `progress` from `EditorPanel`'s parameters list and Destructuring.
2. Remove `progress` from `<ConversionProgress ... />` instantiation.

**Verify**: Run `npm run lint`.

### Step 4: Refactor `conversion-progress.tsx` to directly consume progress via Hook

Modify `/components/media-converter/views/editor/conversion-progress.tsx` to consume the progress updates directly.

1. Import `useFFmpegProgress` from `../../hooks/use-ffmpeg-loader`.
2. Remove `progress` from `ConversionProgress`'s parameter props and typescript interface signature.
3. Inside the `ConversionProgress` component function body, retrieve the progress value:
   ```ts
   const progress = useFFmpegProgress();
   ```

**Verify**: Run `npm run build` and ensure the entire app compiles and builds successfully with zero linting errors.

## Done criteria

- [ ] `npm run lint` exits with 0.
- [ ] `npm run build` exits with 0.
- [ ] Conversion progress functions correctly, updating the progress bar smoothly.
- [ ] Changing progress does not trigger re-renders in other parts of the editor interface (verified by checking that video previews and configuration panels do not flash/reload during conversion).

## STOP conditions

- If there are typescript type issues on React context during compilation, ensure the `FFmpegContextType` interface has been fully updated to remove the dynamic progress keys.

## Maintenance notes

- Any future developers wanting to display conversion progress in another visual part of the layout can simply call the custom `useFFmpegProgress` hook directly without worrying about state side-effects or causing excessive re-renders elsewhere.
