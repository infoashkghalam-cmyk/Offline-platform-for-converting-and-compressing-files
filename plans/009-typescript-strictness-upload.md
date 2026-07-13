# Plan 009: Enforce TypeScript Strictness in Upload Component

> **Executor instructions**: Follow this plan step by step. Run every
> verification command and confirm the expected result before moving to the
> next step. If anything in the "STOP conditions" section occurs, stop and
> report — do not improvise. When done, update the status row for this plan
> in `plans/README.md`.
>
> **Drift check (run first)**: Compare current `components/media-converter/views/upload/upload-views.tsx` with the code below before proceeding.

## Status

- **Priority**: P3
- **Effort**: S
- **Risk**: LOW
- **Depends on**: none
- **Category**: tech-debt
- **Planned at**: N/A, 2026-07-11

## Why this matters

To adhere to the core "TypeScript Strictness" guidelines defined in `AGENTS.md`, we must strictly type components across the codebase. Currently, `UploadPlaceholder` in `upload-views.tsx` uses an `any` typecast signature (`({ info, fileInputRef, handleDrop }: any)`). Replacing this with a precise TS interface ensures safety, eliminates compilation-time warnings, and prevents silent regressions.

## Current state

- `components/media-converter/views/upload/upload-views.tsx` — Declares placeholder components with `any` parameters.

Current placeholder declaration in `upload-views.tsx:4-5`:
```tsx
export function UploadPlaceholder({ info, fileInputRef, handleDrop }: any) {
```

## Commands you will need

| Purpose   | Command                  | Expected on success |
|-----------|--------------------------|---------------------|
| Typecheck | `npm run lint`           | exit 0, no errors   |
| Tests     | `npm run test`           | all pass            |

## Scope

**In scope**:
- `components/media-converter/views/upload/upload-views.tsx`

**Out of scope**:
- Modifications to core validation or state logic inside parent hooks or components.

## Steps

### Step 1: Replace `any` typing with strict Prop Interface
Edit `/components/media-converter/views/upload/upload-views.tsx` to add imports and declare `UploadPlaceholderProps` interface, then apply it to `UploadPlaceholder` component params.

```tsx
import { AlertCircle, Loader2 } from 'lucide-react';
import { RefObject } from 'react';

interface UploadPlaceholderProps {
  info: {
    icon: React.ReactNode;
    title: string;
    desc: string;
    accept: string;
    color: string;
  };
  fileInputRef: RefObject<HTMLInputElement | null>;
  handleDrop: (e: React.DragEvent<HTMLDivElement>) => void;
}

export function UploadPlaceholder({ info, fileInputRef, handleDrop }: UploadPlaceholderProps) {
  return (
    // ... rest of the component is unchanged
```

**Verify**: `npm run lint` → exits 0, no errors.

## Test plan

- Confirm that compiling and linting the Next.js applet shows zero TypeScript complaints regarding `upload-views.tsx`.

## Done criteria

- [ ] Linter is completely green.
- [ ] No `any` types remain in `components/media-converter/views/upload/upload-views.tsx`.
