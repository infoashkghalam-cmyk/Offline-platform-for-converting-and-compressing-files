# System Architecture

This document outlines the architectural decisions, structural patterns, and data flow of the Media Converter application.

## 1. High-Level Architecture

The application is built on **Next.js 15 (App Router)** and **React 19**, functioning almost entirely as a **Client-Side Single Page Application (SPA)** wrapped within the Next.js framework. 

The core architectural mandate is **Privacy-First & Offline-First**. No media files are ever transmitted to a backend server. All video, audio, and image transformations are processed securely on the user's local machine via WebAssembly.

---

## 2. Core Subsystems

### A. Media Processing Pipeline (`@ffmpeg/ffmpeg`)
The application utilizes FFmpeg compiled to WebAssembly.
- **Shared Singleton FFmpeg Context (`use-ffmpeg-context.ts`)**: Initializes and keeps a single active FFmpeg instance alive. This context guards against concurrent reload races, exposes standard loaded states, and provides resource leak protection by automatically revoking unused WebAssembly URLs (`URL.revokeObjectURL`).
- **Conversion Engine (`use-media-conversion-runner.ts` / `use-media-conversion.ts`)**: Pulls standard `File` blobs and parses configuration selections (format, quality, bitrate) into optimized, sanitized FFmpeg command-line arguments.
- **Safe Filename Sanitization**: Filenames are strictly sanitized before writing into FFmpeg's virtual filesystem (MEMFS) to ensure shell-injection protection and filename compatibility.
- **PNG Transparency Flattening**: Special translation rules flatten alpha channels of transparent `.png` files onto a solid background during `.jpg` encoding to avoid conversion failure or dark backgrounds.
- **Thread Management**: FFmpeg runs in Web Workers (multi-threaded build) to prevent blocking the main UI thread during heavy video encoding tasks.

### B. Optimized Rendering & State Architecture
- **Decoupled Progress States (`use-ffmpeg-progress.ts`)**: To prevent high-frequency progress updates from triggering full-tree React re-renders on every percent increment, the conversion progress state is decoupled from the main parent panel. Updates bypass top-level layout components to render only local progress bars and indicators.
- **Stable References & Memoization**: Pure visual leaf components are fully wrapped in `React.memo` and event handlers are stabilized with `useCallback` to maintain peak interactive responsiveness (60FPS) while video transcoding runs.

### C. UI & Component Architecture
The UI follows a modular design pattern, deeply integrated with Tailwind CSS v4 and `cva` for variant management.
- **`components/ui/`**: Base components (buttons, cards, progress bars) styled for the project's unique "Cinematic Dark Mode" and physics-based lighting.
- **`components/media-converter/`**: Feature-specific components (Upload Area, Format Selector, Hardware Config). Presentation layer is strictly separated from low-level WebAssembly runner hooks.

### D. Kinematic Cursor System
A specialized global cursor (`components/custom-cursor/`) replaces the OS default cursor on fine-pointer devices.
- Built using `motion/react` (`useSpring`, `useVelocity`).
- Injects 60FPS fluid motion independent of React's render cycle where possible to guarantee zero-lag tracking.
- Contextually morphs by querying the DOM or React contexts for hovered element types (e.g., text nodes vs. interactive buttons).

---

## 3. Data Flow (Conversion Lifecycle)

1. **Input**: User drops a file into `<UploadArea />`.
2. **Metadata Extraction**: File object is parsed, mime-type identified, and mapped to internal `MediaType` (audio, video, image) inside `use-media-file.ts`.
3. **Configuration**: User interacts with `<FormatSelector />` and `<QualitySelector />`. State is held in the local parent component or context.
4. **Execution**: Upon clicking "Convert", the shared FFmpeg singleton writes the sanitized file to MEMFS, executes the command, and streams progress updates locally.
5. **Output**: The output file is read from MEMFS, converted back into a blob with a standardized output MIME type, and presented to the user via a downloadable Object URL.

---

## 4. Testing Infrastructure (Vitest)
A rigorous client-side testing baseline is established using **Vitest**:
- **Verification Commands**: Unit tests are executed via `npm run test` or `npx vitest`.
- **Target Boundaries**: Core utilities under `core/utils/` (such as MIME mappers, filename sanitization, file validators, and complex FFmpeg argument builders) are fully unit-tested to guarantee zero regressions.

---

## 5. Asset Delivery & Caching Strategy
- **FFmpeg WASM Binaries**: Loaded from unpkg/CDN on initial visit, then intercepted and permanently cached locally in the browser's Cache Storage via Service Workers to support fully offline conversions.
- **Fonts**: `Vazirmatn` is loaded via `next/font/google` at build time to prevent Cumulative Layout Shift (CLS) and ensure instant RTL rendering.
- **Styles**: Tailwind v4 is integrated natively via PostCSS. Global CSS handles custom layers (`base-layer.css`, `shadcn-theme.css`, `shadcn-vars.css`).

---

## 6. Extensibility (Agent Skills)
The project includes an `agent-skills/` directory. This is an architectural choice for **AI-assisted development**. It defines workflows, quality checks (Knip, ESLint), and UI engineering bounds so that LLM agents interacting with the codebase maintain strict architectural compliance without human intervention.
