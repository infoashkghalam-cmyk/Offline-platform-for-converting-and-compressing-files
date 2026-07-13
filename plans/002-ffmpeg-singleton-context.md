# Plan 002: Shared Singleton FFmpeg Context

> **Executor instructions**: Follow this plan step by step. Run every verification command and confirm the expected result before moving to the next step. If anything in the "STOP conditions" section occurs, stop and report — do not improvise. When done, update the status row for this plan in `plans/README.md`.
>
> **Drift check (run first)**: Compare code locations in "Current state" against the live codebase before proceeding.

## Status

- **Priority**: P1
- **Effort**: M
- **Risk**: MED
- **Depends on**: plans/001-ffmpeg-loader-resilience.md
- **Category**: tech-debt
- **Planned at**: 2026-07-11

## Why this matters

Currently, the `useFFmpegLoader` hook maintains local React state (`progress`, `isLoadingEngine`, `engineError`) and instance refs (`ffmpegRef`, `loadPromiseRef`) inside the hook function body. This makes it an instantiable, non-singleton hook. If another component in the tree calls `useFFmpegLoader` (e.g. to pre-load the engine, show engine status in a header bar, or check caching status), it will spawn a separate, concurrent FFmpeg download and WebAssembly compilation thread, wasting up to 30MB of mobile bandwidth and leading to thread collisions. This plan refactors the loader into a shared React Context Provider (`FFmpegProvider`) and exports a singleton-backed hook (`useFFmpeg`) that preserves the reactive states across all components.

## Current state

- **In-Scope Files**:
  - `/components/media-converter/hooks/use-ffmpeg-loader.ts` — contains the hook that needs to be migrated to a React context.
  - `/components/media-converter/hooks/use-media-conversion.ts` — consumes the loading function.
  - `/app/layout.tsx` or `/components/media-converter/index.tsx` — where the provider will be wrapped.

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Typecheck | `npm run lint`           | exit 0, no errors   |
| Build     | `npm run build`          | exit 0, no errors   |

## Scope

**In scope**:
- `/components/media-converter/hooks/use-ffmpeg-loader.ts` (rewrite as context/hook)
- `/components/media-converter/hooks/use-media-conversion.ts`
- `/components/media-converter/index.tsx` (or layouts)

**Out of scope**:
- Changes to the underlying FFmpeg library version or loading config options.

## Steps

### Step 1: Create `FFmpegProvider` in `use-ffmpeg-loader.ts`
Modify `/components/media-converter/hooks/use-ffmpeg-loader.ts` to implement a React Context and Context Provider.

1. Create `FFmpegContext` with type properties matching:
   ```typescript
   interface FFmpegContextType {
     progress: number;
     setProgress: (p: number) => void;
     isLoadingEngine: boolean;
     engineError: string | null;
     loadFFmpeg: (background?: boolean) => Promise<any>;
     ffmpegRef: React.MutableRefObject<any>;
   }
   ```
2. Implement `FFmpegProvider` that wraps children and holds the state and refs. Moving the refs to the provider ensures they remain singletons.
3. Export a custom `useFFmpeg` hook that uses `useContext(FFmpegContext)` and throws a clear error if used outside a provider.

**Verify**: Run `npm run lint` and verify it compiles without syntax errors.

### Step 2: Wrap the application in the provider
Update `/components/media-converter/index.tsx` to wrap the top-level container structure in `<FFmpegProvider>` so that all children components have access to the context.

**Verify**: Run `npm run lint` and verify it passes.

### Step 3: Update `useMediaConversion` caller logic
In `/components/media-converter/hooks/use-media-conversion.ts`, replace the direct call to `useFFmpegLoader` with the unified, singleton hook `useFFmpeg`.

**Verify**: Run `npm run build` to confirm the full type checks and compilation succeed.

## Done criteria

- [ ] One and only one `FFmpeg` class instance is instantiated globally across the tree.
- [ ] Concurrent calls to `useFFmpeg` share the exact same `progress` and `isLoadingEngine` states.
- [ ] `npm run build` succeeds with zero errors.

## STOP conditions

- If wrapping in a Next.js Server Component breaks, make sure `'use client';` is specified at the top of the provider file (it is already in `index.tsx`, so wrapping there is safe).

## Maintenance notes

- This singleton-based context makes it extremely easy to implement background-loading indicators or dashboard widgets showing cache status without duplicating resources.
