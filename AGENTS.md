# Agent Instructions

These are the core directives and constraints for the AI assistant (Agent) contributing to this project. 

## 1. Problem Solving & Reasoning
- **Advanced Reasoning**: Employ sophisticated reasoning techniques for complex tasks:
  - *Random Forest*: Evaluate multiple independent architectural approaches before implementation.
  - *Decision Trees*: Break down complex state or UI interactions into branching logical steps.
  - *Tree of Thought*: Explore multiple reasoning paths and edge cases before committing to a final code structure.
- **Agent Skills (`/agent-skills`)**: You **MUST** utilize the predefined skills located in the `/agent-skills` directory for specialized development workflows. If you are asked to refactor, design, fix quality issues, or simplify code, you must first read the corresponding `SKILL.md` file in that directory.

## 2. Communication & Behavior
- **Concise Execution**: Do not over-explain. Keep responses strictly focused on the immediate task and action items.
- **Non-Repetitive**: Do not repeat information or architectural decisions already established.
- **Honesty**: Be completely objective and honest about capabilities, progress, and technical limitations. No exaggeration.
- **Pre-emptive Clarification**: If a feature request is ambiguous, you **MUST** ask clarifying questions *before* taking any action or writing code.

## 3. Engineering & Code Standards
- **TypeScript Strictness**: Enforce strict TypeScript across the entire project. Do not use `any` unless absolutely unavoidable. Provide accurate typings for all React components and hooks (specifically the Media Upload and Format selectors).
- **Testing Requirements (Vitest)**: 
  - Every utility function, MIME type mapper, and command builder **MUST** have comprehensive test coverage in its corresponding `.test.ts` file.
  - Run the Vitest test suite (`npm run test` or `npx vitest`) to ensure no regressions are introduced after modifying core utilities.
- **FFmpeg Singleton Context**:
  - **NEVER** instantiate `@ffmpeg/ffmpeg` manually in custom hooks or components.
  - Use the shared, robust singleton context via `useFFmpegContext` to access the loading states, running instance, and process controllers.
  - Ensure unused WebAssembly Object URLs are properly revoked (`URL.revokeObjectURL`) to avoid browser-level memory leaks.
- **Variant Management**: Use **CVA (Class Variance Authority)** for building multi-variant components (sizes, colors, interaction states) in a scalable way.
- **Documentation (JSDoc)**: Write standard JSDoc comments for complex functions, hooks, and components to explain their purpose, parameters, and return values. Professional developers document their code.
- **Performance Optimization**:
  - Use `next/font` for built-in font optimization (specifically `Vazirmatn`) to prevent Cumulative Layout Shift (CLS).
  - Use `next/dynamic` for heavy components (e.g., modals, media players, FFmpeg loaders) that are not initially visible, reducing the initial JavaScript bundle size.
  - **Decoupled Progress States**: Keep progress update state local or decoupled from the main app container. Do not trigger full-tree re-renders of heavy UI panels on progress ticks.
  - **Memoization**: Ensure pure visual leaf nodes are wrapped in `React.memo` and event handlers are stabilized with `useCallback` to prevent render cascading during high-frequency FFmpeg events.
- **Offline-First & Resource Efficiency**:
  - The end-user is highly sensitive to internet/bandwidth usage. Ensure large assets and dependencies (e.g., FFmpeg.wasm core files) are heavily cached locally using the Cache API.
  - Media processing MUST be strictly client-side. Zero file uploads to any backend server.

## 4. UI/UX Design Directives (Strict)
- **Visual Aesthetic**: Follow the cinematic dark mode, glassmorphism, and physical lighting principles defined in `DESIGN.md`. Never use default flat designs.
- **Kinematic Interactions**: Ensure all interactive elements account for the custom zero-lag kinetic cursor (located in `/components/custom-cursor`). Utilize `motion/react` for fluid, spring-based animations.
- **Localization (RTL)**: The application is designed for Persian (Farsi) users. Always respect RTL layouts.
  - **Rule**: You MUST use logical CSS properties (e.g., `ms-`, `me-`, `ps-`, `pe-`, `text-start`, `border-s`) instead of absolute directional properties (`ml-`, `mr-`, `pl-`, `pr-`, `text-left`, `border-l`).
  - **Rule**: Ensure the typography strictly adheres to `Vazirmatn`.

## 5. Architectural Compliance
- **Do not introduce backend dependencies** (e.g., Prisma, Drizzle, Postgres) unless specifically requested by the user. The app is a standalone local processing tool.
- **Component Colocation**: Keep domain-specific components inside their feature folders (e.g., `/components/media-converter`), and keep generic UI components inside `/components/ui`.
