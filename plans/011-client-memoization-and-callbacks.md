# Plan 011: Pure Component Memoization & Stable Handler References

> **Executor instructions**: Follow this plan step by step. Run every verification command and confirm the expected result before moving to the next step. If anything in the "STOP conditions" section occurs, stop and report — do not improvise. When done, update the status row for this plan in `plans/README.md`.
>
> **Drift check (run first)**: Compare the "Current state" excerpts against the live code before proceeding; on a mismatch, treat it as a STOP condition.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/010-decouple-progress-state-renders.md
- **Category**: perf
- **Planned at**: 2026-07-11

## Why this matters

In complex React applications, any change in parent state (such as selecting a format, adjusting thread configurations, or rendering error alerts) triggers a full re-render of all child components in the tree unless they are wrapped in `React.memo` and their props remain referentially stable. Currently, event handlers like `handleConvert`, `resetState`, `changeMode`, and file select callbacks are recreated from scratch on every single state change because they are not wrapped in `useCallback`.

This plan stabilizes all event handlers using the `useCallback` hook across our React hooks, and wraps static and configuration components in `React.memo`. This guarantees that adjusting a setting (e.g., sliding the threads slider or choosing a quality preset) only re-renders the specific component affected, rather than re-evaluating the entire panel tree, improving UI response times and rendering efficiency.

## Current state

The files in scope:
- `/components/media-converter/hooks/use-media-file.ts` — defines file selection and configuration handlers.
- `/components/media-converter/hooks/use-hardware-config.ts` — defines core hardware settings handlers.
- `/components/media-converter/hooks/use-media-conversion.ts` — defines conversion action handlers.
- `/components/media-converter/views/editor/file-header.tsx` — displays the header of selected file.
- `/components/media-converter/views/editor/media-preview.tsx` — displays the preview of selected media.
- `/components/media-converter/views/editor/format-selector.tsx` — selection buttons for target format.
- `/components/media-converter/views/editor/quality-selector.tsx` — toggle preset vs customized quality.
- `/components/media-converter/views/editor/hardware-config.tsx` — hardware thread configurations.

### Code Snippets

`/components/media-converter/hooks/use-media-file.ts` (Lines 90-100):
```ts
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) processFile(e.target.files[0]);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) processFile(e.dataTransfer.files[0]);
  };
```

`/components/media-converter/hooks/use-hardware-config.ts` (Lines 44-53):
```ts
  const changeMode = (newMode: HardwareMode) => {
    setMode(newMode);
    localStorage.setItem('hw_mode', newMode);
  };

  const changeThreads = (threads: number) => {
    const validThreads = Math.max(1, Math.min(threads, maxConcurrency));
    setManualThreads(validThreads);
    localStorage.setItem('hw_threads', validThreads.toString());
  };
```

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Typecheck | `npm run lint`           | exit 0, no errors   |
| Build     | `npm run build`          | exit 0, no errors   |

## Scope

**In scope**:
- `/components/media-converter/hooks/use-media-file.ts`
- `/components/media-converter/hooks/use-hardware-config.ts`
- `/components/media-converter/hooks/use-media-conversion.ts`
- `/components/media-converter/views/editor/file-header.tsx`
- `/components/media-converter/views/editor/media-preview.tsx`
- `/components/media-converter/views/editor/format-selector.tsx`
- `/components/media-converter/views/editor/quality-selector.tsx`
- `/components/media-converter/views/editor/hardware-config.tsx`

**Out of scope**:
- Do not modify styling classes, layout structures, or visual elements.

## Steps

### Step 1: Wrap callback handlers in `useCallback` in core hooks

Update our custom hooks to ensure all returned function references remain stable across renders.

1. In `/components/media-converter/hooks/use-media-file.ts`:
   - Import `useCallback` from `'react'`.
   - Wrap `processFile`, `handleFileSelect`, `handleDrop`, `updateTargetFormat`, `updateTargetQuality`, `updateIsFormatOnly`, and `resetState` in `useCallback` with correct dependency arrays.
2. In `/components/media-converter/hooks/use-hardware-config.ts`:
   - Import `useCallback` from `'react'`.
   - Wrap `changeMode` and `changeThreads` in `useCallback` with correct dependency arrays (e.g., `maxConcurrency` for `changeThreads`).
3. In `/components/media-converter/hooks/use-media-conversion.ts`:
   - Import `useCallback` from `'react'`.
   - Wrap `handleConvert` and `resetStateWithErrors` in `useCallback` with correct dependency arrays.

**Verify**: Run `npm run lint` and confirm code compiles without issues.

### Step 2: Memoize static and config views under `/views/editor`

Optimize our child components to bypass visual reconciliations unless their actual properties have changed.

1. In `/components/media-converter/views/editor/file-header.tsx`:
   - Wrap the exported component in `React.memo()`.
2. In `/components/media-converter/views/editor/media-preview.tsx`:
   - Wrap the exported component in `React.memo()`.
3. In `/components/media-converter/views/editor/format-selector.tsx`:
   - Wrap the exported component in `React.memo()`.
4. In `/components/media-converter/views/editor/quality-selector.tsx`:
   - Wrap the exported component in `React.memo()`.
5. In `/components/media-converter/views/editor/hardware-config.tsx`:
   - Wrap the exported component in `React.memo()`.

**Verify**: Run `npm run build` and ensure the full compilation succeeds.

## Done criteria

- [ ] `npm run lint` exits with 0.
- [ ] `npm run build` exits with 0.
- [ ] Changing target formats, qualities, and options feels completely responsive.
- [ ] Profiling shows that static/preview elements are not re-rendered during control panel adjustments.

## STOP conditions

- If any `useCallback` warnings occur regarding missing dependencies (e.g. ESLint rules), verify that all referenced outer variables are included in the dependency arrays. Do not ignore linter warnings.

## Maintenance notes

- Any additional sliders, control buttons, or toggle states added to the editor panel in the future will automatically inherit these stable references, maintaining optimal performance.
