# Plan 018: Parallelize FFmpeg Core & WebAssembly Asset Loading

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Compare `components/media-converter/hooks/use-ffmpeg-context.ts` against live code.

## Status

- **Priority**: P2
- **Effort**: S
- **Risk**: LOW
- **Depends on**: plans/015-baseline-dependencies-setup.md
- **Category**: perf
- **Planned at**: uncommitted baseline, 2026-07-14

## Why this matters

In `FFmpegProvider` (`use-ffmpeg-context.ts`), `ffmpeg-core.js` and `ffmpeg-core.wasm` asset URLs are resolved sequentially with `await`:
```typescript
coreURL = await fetchWithCache(`${baseURL}/ffmpeg-core.js`, 'text/javascript');
wasmURL = await fetchWithCache(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm');
```
Because network requests to CDN binaries run sequentially rather than concurrently, initial WebAssembly initialization experiences up to 2x latency overhead on cold starts.

## Current state

File: `components/media-converter/hooks/use-ffmpeg-context.ts` (lines 83–88):
```typescript
    loadPromiseRef.current = (async () => {
      let coreURL: string | null = null;
      let wasmURL: string | null = null;
      try {
        coreURL = await fetchWithCache(`${baseURL}/ffmpeg-core.js`, 'text/javascript');
        wasmURL = await fetchWithCache(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm');
        await ffmpeg.load({ coreURL, wasmURL });
        return ffmpeg;
```

## Commands you will need

| Purpose   | Command            | Expected on success |
|-----------|--------------------|---------------------|
| Typecheck | `npx tsc --noEmit` | exit 0, no errors   |
| Tests     | `npm run test`     | exit 0, all pass    |

## Scope

**In scope**:
- `components/media-converter/hooks/use-ffmpeg-context.ts`

**Out of scope**:
- Altering caching logic inside `fetchWithCache` or changing FFmpeg version parameters

## Steps

### Step 1: Parallelize asset fetching with Promise.all

In `components/media-converter/hooks/use-ffmpeg-context.ts`, replace sequential calls with `Promise.all`:

```typescript
    loadPromiseRef.current = (async () => {
      let coreURL: string | null = null;
      let wasmURL: string | null = null;
      try {
        [coreURL, wasmURL] = await Promise.all([
          fetchWithCache(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
          fetchWithCache(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm')
        ]);
        await ffmpeg.load({
          coreURL,
          wasmURL,
        });
        return ffmpeg;
```

**Verify**: `npx tsc --noEmit` → exit 0

### Step 2: Validate full test suite

Run test suite to ensure engine provider tests continue passing.

**Verify**: `npm run test` → exit 0

## Test plan

- Execute `npx tsc --noEmit` and `npm run test` to verify zero regressions.

## Done criteria

- [ ] `npx tsc --noEmit` exits 0
- [ ] `npm run test` exits 0
- [ ] `plans/README.md` status row updated

## STOP conditions

- If `Promise.all` fails to handle network errors cleanly in test environments.
