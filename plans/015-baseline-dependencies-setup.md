# Plan 015: Establish Baseline Dependency Installation & Environment Check

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Compare `package.json` against live code before proceeding.

## Status

- **Priority**: P1
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: dx
- **Planned at**: uncommitted baseline, 2026-07-14

## Why this matters

The repository requires installed dependencies (`node_modules`) to run standard build, linting (`npm run lint`), and testing (`npm run test`) verification commands. Without dependencies installed, automated verification gates cannot execute.

## Current state

- `package.json` specifies all runtime and dev dependencies including `@ffmpeg/ffmpeg`, `next`, `react`, `vitest`, `typescript`, and `eslint`.
- The `node_modules` directory is absent, causing `npx tsc`, `npm run lint`, and `npm run test` to fail.

## Commands you will need

| Purpose   | Command           | Expected on success |
|-----------|-------------------|---------------------|
| Install   | `npm install`     | exit 0, dependencies installed |
| Typecheck | `npx tsc --noEmit`| exit 0, no errors   |
| Tests     | `npm run test`    | exit 0, all tests pass |
| Lint      | `npm run lint`    | exit 0, no lint errors |

## Scope

**In scope**:
- Workspace dependencies (`node_modules`) via `npm install`

**Out of scope**:
- Adding or upgrading packages in `package.json` unnecessarily

## Steps

### Step 1: Install workspace node dependencies

Run `npm install` to populate `node_modules`.

**Verify**: `npm install` → exit 0, `node_modules/` directory created.

### Step 2: Validate TypeScript compilation, linting, and Vitest suite

Execute the baseline typecheck, lint, and test suite.

**Verify**: `npx tsc --noEmit; npm run lint; npm run test` → exit 0 with all unit tests passing.

## Test plan

- Execute `npm run test` to confirm all 18 existing unit test files in `components/media-converter` pass without errors.

## Done criteria

- [ ] `node_modules` exists
- [ ] `npx tsc --noEmit` exits 0
- [ ] `npm run lint` exits 0
- [ ] `npm run test` exits 0
- [ ] `plans/README.md` status row updated

## STOP conditions

- `npm install` fails due to network or registry errors.
- TypeScript compiler reports pre-existing non-resolvable type errors.

## Maintenance notes

- Future verification steps in subsequent plans rely on `npm run test` and `npx tsc --noEmit`.
