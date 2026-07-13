# Plan 004: Vitest Unit Testing Baseline

> **Executor instructions**: Follow this plan step by step. Run every verification command and confirm the expected result before moving to the next step. If anything in the "STOP conditions" section occurs, stop and report — do not improvise. When done, update the status row for this plan in `plans/README.md`.
>
> **Drift check (run first)**: Confirm the `package.json` dependencies and script lines before installing packages.

## Status

- **Priority**: P2
- **Effort**: M
- **Risk**: LOW
- **Depends on**: none
- **Category**: tests
- **Planned at**: 2026-07-11

## Why this matters

The codebase currently contains absolutely zero test files or test runner configurations. Any modifications to the complex core media processing logic—such as the CRF percentage conversion calculations for H.264 (libx264) and VP8 (libvpx), fallback argument builders, or file validators—can easily cause silent regressions that break conversions on different platforms. This plan sets up Vitest (a fast, modern Next.js-compatible unit test runner) and establishes high-confidence, baseline unit tests for our key utility logic.

## Current state

- **In-Scope Files**:
  - `/package.json` — needs `vitest` devDependency and `"test": "vitest run"` script.
  - `/components/media-converter/core/utils/ffmpeg-args/build-video-encode-args.ts` — contains the video CRF mapping logic.
  - `/components/media-converter/core/utils/ffmpeg-args/build-audio-encode-args.ts` — contains the audio bitrate mapping logic.
  - `/components/media-converter/core/utils/file-validation.ts` — contains the file format and playability verification logic.

## Commands you will need

| Purpose   | Command                         | Expected on success |
|-----------|---------------------------------|---------------------|
| Install   | `npm i -D vitest @vitejs/plugin-react` | exit 0, packages installed |
| Run Tests | `npm run test`                  | exit 0, all tests pass |
| Typecheck | `npm run lint`                  | exit 0, no errors   |

## Scope

**In scope**:
- `/package.json`
- `/vitest.config.ts` (create)
- `/components/media-converter/core/utils/ffmpeg-args/build-video-encode-args.test.ts` (create)
- `/components/media-converter/core/utils/ffmpeg-args/build-audio-encode-args.test.ts` (create)
- `/components/media-converter/core/utils/file-validation.test.ts` (create)

**Out of scope**:
- Integration testing with the real WebAssembly worker (FFmpeg class initialization) as it requires web worker environments. Focus strictly on unit testing pure functions (argument construction, regex checking).

## Steps

### Step 1: Install Vitest and Configure
Install `vitest` and `@vitejs/plugin-react` as devDependencies, add a `"test"` script to `package.json`, and create a standard config file `/vitest.config.ts`.

1. Run: `npm install -D vitest @vitejs/plugin-react` (using the package installer tool).
2. Update `/package.json` with `"test": "vitest run"`.
3. Create `/vitest.config.ts`:
   ```typescript
   import { defineConfig } from 'vitest/config';
   import react from '@vitejs/plugin-react';
   import path from 'path';

   export default defineConfig({
     plugins: [react()],
     test: {
       environment: 'jsdom',
       globals: true,
     },
     resolve: {
       alias: {
         '@': path.resolve(__dirname, './'),
       },
     },
   });
   ```

**Verify**: Run `npm run test` (will report "no tests found", which is expected).

### Step 2: Write tests for Video Quality CRF Builders
Create `/components/media-converter/core/utils/ffmpeg-args/build-video-encode-args.test.ts` and write tests asserting that:
1. Target quality `webm` maps correctly to `libvpx` and outputs proper CRF values between 4 and 63.
2. Target quality `mp4` maps correctly to `libx264` and outputs proper CRF values between 15 and 40.
3. Fallback behavior with invalid/text qualities resolves to safe defaults.

**Verify**: Run `npm run test` and confirm video encode tests pass.

### Step 3: Write tests for File Validation logic
Create `/components/media-converter/core/utils/file-validation.test.ts` and write unit tests for `getFileTypeAndValidateBase` asserting that:
1. Valid video extensions are recognized correctly as `video`.
2. Mismatched formats (e.g. uploading a PNG inside a Video section) return the correct Persian validation error messages.
3. Empty files (0 bytes) are rejected with a helpful message.

**Verify**: Run `npm run test` and confirm all tests pass.

## Done criteria

- [ ] `vitest` is installed and registered in `devDependencies`.
- [ ] `npm run test` runs and executes at least 2 test suites.
- [ ] All written test cases pass successfully.
- [ ] Linter and compiler builds continue to compile without error.

## STOP conditions

- If Vitest complains about React 19 typings, ensure `jsdom` is properly configured, or mock React imports if they are not needed for pure function tests.

## Maintenance notes

- Any new format added to the UI in `/components/media-converter/core/constants.ts` should also be added to `/components/media-converter/core/utils/file-validation.test.ts` to prevent validation regressions.
