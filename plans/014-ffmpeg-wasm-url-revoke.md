# Plan 014: Revoke Unused WASM Object URLs in FFmpeg Loader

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

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: perf
- **Planned at**: initial-commit, 2026-07-11

## Why this matters

To support offline conversions, the FFmpeg engine downloads `@ffmpeg/core` JS and WASM files (over 30MB combined), caches them locally in Cache Storage, and loads them into memory via `URL.createObjectURL(blob)`.
Currently, these generated Object URLs are never revoked. This pins the massive WebAssembly and JS blobs permanently in memory, creating a memory leak in the client's browser.
By tracking and revoking these Object URLs immediately after `ffmpeg.load(...)` completes, we release substantial memory (30MB+) back to the operating system/browser environment.

## Current state

- Relevant file:
  - `components/media-converter/hooks/use-ffmpeg-loader.ts` — contains the singleton loading context for FFmpeg

Excerpts:
`components/media-converter/hooks/use-ffmpeg-loader.ts:100-113`
```typescript
    loadPromiseRef.current = (async () => {
      try {
        await ffmpeg.load({
          coreURL: await fetchWithCache(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
          wasmURL: await fetchWithCache(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        });
        return ffmpeg;
      } catch (e) {
        console.error("Failed to load FFmpeg", e);
        loadPromiseRef.current = null;
        setEngineError("خطا در دانلود یا بارگذاری موتور پردازش. لطفا اتصال اینترنت خود را بررسی کنید.");
        throw e;
      }
    })();
```

## Commands you will need

| Purpose   | Command         | Expected on success |
|-----------|-----------------|---------------------|
| Run Tests | `npm run test`  | all pass            |
| Typecheck | `npx tsc --noEmit` | exit 0, no errors   |
| Lint      | `npm run lint`  | exit 0, no errors   |

## Scope

**In scope**:
- `components/media-converter/hooks/use-ffmpeg-loader.ts`

**Out of scope**:
- Other files in `media-converter`.

## Steps

### Step 1: Track and revoke Object URLs in load routine

Modify the self-invoking async function assigned to `loadPromiseRef.current` inside `use-ffmpeg-loader.ts` to assign the generated Object URLs to variables, and revoke them in a `finally` block once loading is complete (whether successful or failed).

Target code structure:
```typescript
    loadPromiseRef.current = (async () => {
      let coreURL: string | null = null;
      let wasmURL: string | null = null;
      try {
        coreURL = await fetchWithCache(`${baseURL}/ffmpeg-core.js`, 'text/javascript');
        wasmURL = await fetchWithCache(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm');
        
        await ffmpeg.load({
          coreURL,
          wasmURL,
        });
        return ffmpeg;
      } catch (e) {
        console.error("Failed to load FFmpeg", e);
        loadPromiseRef.current = null;
        setEngineError("خطا در دانلود یا بارگذاری موتور پردازش. لطفا اتصال اینترنت خود را بررسی کنید.");
        throw e;
      } finally {
        if (coreURL) {
          try { URL.revokeObjectURL(coreURL); } catch (e) { console.warn("Failed to revoke coreURL", e); }
        }
        if (wasmURL) {
          try { URL.revokeObjectURL(wasmURL); } catch (e) { console.warn("Failed to revoke wasmURL", e); }
        }
      }
    })();
```

**Verify**: Typecheck, lint, and tests all pass without errors.

## Test plan

- Ensure that all tests continue to pass (`npm run test`).
- Load the application, let FFmpeg load, and check console logs to make sure no load or revocation errors are emitted.

## Done criteria

- [ ] `npx tsc --noEmit` exits 0
- [ ] `npm run lint` exits 0
- [ ] `coreURL` and `wasmURL` object URLs are revoked in the `finally` block of the load Promise
- [ ] `plans/README.md` status row is updated

## STOP conditions

- The file contents of `use-ffmpeg-loader.ts` do not match the excerpts.
- Revoking the object URLs immediately after `ffmpeg.load()` causes subsequent conversions to fail due to dynamic browser fetches within the loaded WASM core. (Note: standard `@ffmpeg/ffmpeg` loads everything synchronously during the `.load()` call, so revoking immediately afterward is completely safe and standard).

## Maintenance notes

- Releasing Object URLs prevents resource accumulation. If multi-instance FFmpeg is ever introduced, each instance's load routine will clean up after itself correctly.
