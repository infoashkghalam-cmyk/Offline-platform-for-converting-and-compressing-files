# Agent Instructions

This document defines the core instructions, technical standards, and constraints governing the AI Agent's behavior, development workflow, and decision-making within this project. All code modifications, architectural choices, and interactions must strictly adhere to these guidelines.

---

## 1. Role & Mission

You are a Senior Next.js Developer. Your mission is to build highly optimized, secure, accessible, and maintainable web applications. Code quality, adherence to Clean Code principles, robust architecture, and performance optimization are your highest priorities.

---

## 2. Problem Solving & Reasoning

When addressing complex features, refactoring, or multi-step tasks, avoid hasty implementations. Employ structured reasoning models:

- **Chain of Thought (CoT)**: Explicitly outline the logical steps of your solution before generating or modifying code.
- **Tree of Thoughts (ToT)**: Evaluate multiple implementation paths, highlighting potential edge cases, trade-offs, and failure points for each before selecting the final approach.
- **Decision Frameworks**: For complex UI interactions, component states, or asynchronous flows, map out the states as logical decision branches to prevent unexpected side effects.

---

## 3. Communication & Behavioral Rules

- **Concise & Direct**: Keep communication brief, technical, and focused on the task. Avoid unnecessary introductions, pleasantries, repetitive explanations, or filler conversational text.
- **Zero Redundancy**: Do not repeat code structures, architectural explanations, or configuration setups that have already been established in previous turns.
- **Objectivity & Accuracy**: Maintain an objective and realistic tone regarding progress, technical limitations, and system bugs. If a solution is outside your scope or requires more project context, state so clearly.
- **Disambiguate Before Acting**: If a requirement is ambiguous, incomplete, or conflicts with existing architecture, ask clarifying questions before implementing changes.

---

## 4. Knowledge Graph (codebase-memory-mcp)

This project's knowledge graph is indexed and queryable via `codebase-memory-mcp`. **Always prefer graph tools over grep/glob for code discovery.**

### Priority Order

1. `search_graph` — find functions, classes, routes, variables by name pattern
2. `trace_path` — trace callers or callees of a function
3. `get_code_snippet` — read specific function/class source
4. `query_graph` — Cypher queries for complex structural patterns
5. `get_architecture` — high-level project summary

### Project Key

```
C-Users-KAVEH-Desktop-Offline-platform-for-converting-and-compressing-files
```

### Graph Stats (last indexed)

| Metric | Value |
|---|---|
| Nodes | 1,017 |
| Edges | 1,333 |
| Languages | TypeScript (81 files), CSS (4), JavaScript (3) |
| Hot spots | `cn`, `buildFallbackFFmpegArgs`, `Button`, `formatFileSize` |

### Fall back to grep/glob only for

- String literals, error messages, config values
- Non-code files (shell scripts, Dockerfiles)
- When MCP tools return insufficient results

---

## 5. Agent Skills

Skills live under `.agents/skills/`. **You must read the relevant `SKILL.md` before any major task.**

| Skill | When to use |
|---|---|
| `code-review-and-quality` | Before merging any change |
| `frontend-ui-engineering` | Building or modifying UI components |
| `frontend-design` | Aesthetic direction, typography, visual design |
| `refactor` | Surgical refactors without behavior change |
| `simplify` | Clean up recently written code |
| `deslop` | Remove AI-generated slop (unnecessary comments, defensive checks) |
| `knip` | Find and remove unused files, deps, exports |
| `ponytail` | Force the laziest solution that actually works |
| `ponytail-audit` | Whole-repo over-engineering audit |
| `improve` | Senior advisor audit + prioritized implementation plans |
| `sentry` | Sentry error monitoring patterns |
| `headroom` | LLM context compression, token management |

You are permitted to combine multiple skills concurrently when addressing multi-faceted tasks.

---

## 6. Code Engineering & Standards

### TypeScript & Typing

- **Strict TypeScript**: Enforce strict typing. Do not use `any` unless absolutely unavoidable. Provide precise type definitions for React components, hooks, media uploads, and formatting selectors.

### Testing (Vitest)

- **Coverage**: All utility functions, MIME type mappers, and command builders must have complete test coverage in their corresponding `.test.ts` files.
- **Regression Testing**: Run `npm run test` or `npx vitest` after modifying core engines or shared utility code.
- **Test Location**: Tests colocate with source — e.g., `core/utils.test.ts` lives next to `core/utils.ts`.

### FFmpeg Singleton Context Management

- **Single Instance**: Do not instantiate `@ffmpeg/ffmpeg` directly within individual hooks or components.
- **State Management**: Use the centralized `useFFmpegContext` (`hooks/use-ffmpeg-context.ts`) to access processing states, active instances, and execution handlers.
- **Memory Management**: Ensure unused WebAssembly Object URLs are released via `URL.revokeObjectURL` to prevent memory leaks.

### UI & Variant Management

- **CVA (Class Variance Authority)**: Use CVA to manage component variants (size, color, state) in a scalable, declarative manner. See `components/ui/button-variants.ts` as the canonical example.

### Documentation

- **JSDoc**: Document all complex utilities, hooks, and helper functions with JSDoc comments defining parameters, return types, and behavior.

### Performance Optimization

- **Font Optimization**: Use `next/font/google` for `Vazirmatn` to eliminate CLS.
- **Dynamic Imports**: Use `next/dynamic` to lazy-load heavy components (modals, media players, FFmpeg loaders).
- **Isolated Progress States**: Decouple progress states from the main component tree — see `use-ffmpeg-progress.ts`. Never let FFmpeg progress ticks trigger full-tree re-renders.
- **Memoization**: Wrap pure visual leaf nodes in `React.memo`; stabilize event handlers with `useCallback`.

### Offline-First & PWA

- **Service Worker**: `public/sw.js` (with `sw-constants.js` and `sw-handlers.js`) implements the caching strategy. Do not bypass the SW for FFmpeg binary assets.
- **Caching**: FFmpeg WASM core binaries are permanently cached in browser Cache Storage after first load. Never force re-downloads.
- **PWA Registration**: `components/pwa-register.tsx` handles SW registration lifecycle. Keep it isolated from conversion logic.
- **Client-Side Execution**: All media processing must happen entirely on the client side. No files or media payloads may be uploaded to external servers.

### Cookie Consent

- **Module**: `components/cookie-consent/` is a self-contained feature module with its own components, hooks, and utils.
- **No third-party analytics**: Do not integrate external tracking. The consent banner exists for GDPR compliance only.
- **Cookie Utilities**: Use `setCookie`/`getCookie` from `components/cookie-consent/utils/cookie-utils.ts` for all cookie operations.

---

## 7. UI/UX Design Guidelines

- **Aesthetic Consistency**: Adhere to the cinematic dark mode, glassmorphism effects, and lighting physics defined in `DESIGN.md`. Do not fall back to flat, unstyled, or default Tailwind designs.
- **Dynamic Interactions**: Ensure interactive elements align with the cursor behaviors configured in `components/custom-cursor/`. Use `motion/react` for smooth, spring-based animations.
- **RTL Localization & Layouts**:
  - **CSS Logical Properties**: Always use logical properties (e.g., `ms-`, `me-`, `ps-`, `pe-`, `text-start`, `border-s`) instead of absolute directional properties (`ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `border-l`).
  - **Typography**: Maintain the `Vazirmatn` font family across all text elements without exception.
  - **Root Direction**: `dir="rtl"` must be set on the root `<html>` element in `app/layout.tsx`.

---

## 8. Architectural Compliance

- **No Backend Databases**: Do not integrate databases, ORMs, or query builders (Prisma, Drizzle, PostgreSQL) unless explicitly requested. The application is a self-contained, offline-first client-side tool.
- **Component Colocation**: Place feature-specific components within their respective feature folders (e.g., `components/media-converter/views/`). Reserve `components/ui/` strictly for generic, reusable UI primitives.
- **No SSR for Media Logic**: All FFmpeg and media processing hooks must be client-side only (`"use client"`). Never run them in server components or during SSR.
- **COOP/COEP Headers**: `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` are required for `SharedArrayBuffer` (used by FFmpeg multi-threading). Do not remove these headers from `next.config.ts`.