# System Architecture

This document outlines the architectural decisions, structural patterns, and data flow of the Media Converter & Compressor platform.

---

## 1. High-Level Architecture

The application is built on **Next.js 15 (App Router)** and **React 19**, functioning almost entirely as a **Client-Side Single Page Application (SPA)** wrapped within the Next.js framework.

The core architectural mandate is **Privacy-First & Offline-First**. No media files are ever transmitted to a backend server. All video, audio, and image transformations are processed securely on the user's local machine via **WebAssembly (FFmpeg.wasm)**.

```
┌─────────────────────────────────────────────────────────────────────┐
│                        Browser (Client Only)                        │
│                                                                     │
│  ┌─────────────────┐    ┌──────────────────┐    ┌───────────────┐  │
│  │   Next.js App   │    │  FFmpeg.wasm Core │    │  Service      │  │
│  │   (App Router)  │───▶│  (Web Worker /   │    │  Worker (SW)  │  │
│  │   React 19 UI   │    │  SharedArrayBuf) │    │  Cache API    │  │
│  └─────────────────┘    └──────────────────┘    └───────────────┘  │
│          │                       │                      │           │
│          ▼                       ▼                      ▼           │
│   ┌─────────────┐      ┌──────────────────┐   ┌─────────────────┐  │
│   │  React Tree │      │  MEMFS (virtual  │   │  Cached WASM    │  │
│   │  motion/    │      │  filesystem)     │   │  Binaries       │  │
│   │  react)     │      └──────────────────┘   └─────────────────┘  │
│   └─────────────┘                                                   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. Directory Structure

```
.
├── app/                          # Next.js App Router
│   ├── components/               # App-level components (icon-design)
│   ├── styles/                   # Global CSS layers
│   │   ├── base-layer.css        # Tailwind base overrides
│   │   ├── shadcn-theme.css      # Shadcn UI theme tokens
│   │   └── shadcn-vars.css       # CSS custom properties
│   ├── globals.css               # Entry CSS (imports styles/)
│   ├── layout.tsx                # Root layout (RTL, fonts, providers)
│   ├── page.tsx                  # Main converter page
│   ├── manifest.ts               # PWA manifest
│   ├── icon.tsx                  # App icon generation
│   ├── not-found.tsx             # 404 page
│   └── offline/page.tsx          # Offline fallback page (PWA)
│
├── components/
│   ├── media-converter/          # Core feature module
│   │   ├── core/
│   │   │   ├── constants.ts      # Format lists, quality maps, MIME maps
│   │   │   ├── types.ts          # Shared TypeScript types & interfaces
│   │   │   ├── utils.ts          # Shared utilities (formatFileSize, etc.)
│   │   │   ├── utils.test.ts     # Vitest unit tests
│   │   │   └── utils/            # Sub-utilities (ffmpeg-args/, file-validation/)
│   │   ├── hooks/
│   │   │   ├── use-ffmpeg-context.ts       # Singleton FFmpeg instance
│   │   │   ├── use-ffmpeg.ts               # FFmpeg initialization
│   │   │   ├── use-ffmpeg-progress.ts      # Decoupled progress state
│   │   │   ├── use-media-conversion.ts     # Orchestration hook
│   │   │   ├── use-media-conversion-runner.ts  # FFmpeg exec runner
│   │   │   ├── use-media-file.ts           # File metadata & type detection
│   │   │   ├── use-media-file-urls.ts      # Object URL lifecycle
│   │   │   └── use-hardware-config.ts      # HW acceleration config
│   │   ├── views/
│   │   │   ├── upload/           # Drop zone / upload area
│   │   │   ├── panels/           # Format & quality selectors
│   │   │   └── editor/           # Output panel, audio player, error/success cards
│   │   └── index.tsx             # Public API (MediaConverter component)
│   │
│   ├── custom-cursor/            # Kinematic cursor system
│   │   ├── components/cursor-svg.tsx
│   │   └── hooks/
│   │       ├── use-cursor-state.ts
│   │       ├── use-cursor-listeners.ts
│   │       └── utils/cursor-detection.ts
│   │
│   ├── cookie-consent/           # GDPR consent module
│   │   ├── components/           # Banner, modal, trigger button
│   │   ├── hooks/use-cookie-consent.ts
│   │   └── utils/cookie-utils.ts
│   │
│   ├── ui/                       # Generic UI primitives (Shadcn-based)
│   │   ├── button.tsx
│   │   ├── button-variants.ts    # CVA variant definitions
│   │   ├── card/                 # Card, CardContent
│   │   └── progress.tsx
│   │
│   ├── pwa-register.tsx          # Service Worker registration
│   └── smooth-scroll-provider.tsx  # Lenis smooth scroll wrapper
│
├── hooks/                        # Shared React hooks
├── lib/
│   └── utils.ts                  # cn() utility (clsx + tailwind-merge)
│
├── public/
│   ├── sw.js                     # Service Worker entry
│   ├── sw-constants.js           # SW cache name constants
│   └── sw-handlers.js            # SW fetch/install/activate handlers
│
├── .agents/skills/               # AI agent skill definitions
├── plans/                        # Historical implementation plan archive
├── AGENTS.md                     # AI agent behavioral guidelines
├── ARCHITECTURE.md               # This document
├── DESIGN.md                     # UI/UX design system
└── README.md                     # Project overview
```

---

## 3. Core Subsystems

### A. Media Processing Pipeline (`@ffmpeg/ffmpeg`)

FFmpeg compiled to WebAssembly is the heart of the platform.

| File | Responsibility |
|---|---|
| `use-ffmpeg.ts` | Loads FFmpeg WASM binaries (multi-thread build with SharedArrayBuffer) |
| `use-ffmpeg-context.ts` | Singleton context — prevents concurrent reload races, exposes state |
| `use-media-conversion-runner.ts` | Writes file to MEMFS, builds args, executes FFmpeg, reads output |
| `use-media-conversion.ts` | Orchestration layer — ties file, config, and runner hooks together |
| `core/utils/ffmpeg-args/` | Pure arg builders: `buildVideoEncodeArgs`, `buildAudioEncodeArgs`, `buildImageArgs`, `buildFallbackFFmpegArgs` |

**Key invariants:**
- A single FFmpeg instance is shared application-wide via `useFFmpegContext`.
- Filenames written to MEMFS are strictly sanitized (shell-injection protection).
- PNG alpha channels are flattened to solid background before JPG encoding.
- FFmpeg runs in a **Web Worker** (multi-threaded build) — the main thread is never blocked.
- Unused WASM Object URLs are released via `URL.revokeObjectURL` after load.

### B. Optimized Rendering & State Architecture

High-frequency FFmpeg progress events (potentially 60+/sec) must not cause UI jank:

- **`use-ffmpeg-progress.ts`**: Progress state lives in a decoupled leaf node, never in the parent converter panel. Only the progress bar and percentage label re-render on each tick.
- **`React.memo`**: All pure visual leaf components are memoized.
- **`useCallback`**: All event handlers passed as props are stabilized to prevent cascade re-renders.

### C. PWA & Offline-First Architecture

| File | Responsibility |
|---|---|
| `public/sw.js` | Service Worker entry point |
| `public/sw-constants.js` | Cache name definitions (`WASM_CACHE`, `STATIC_CACHE`, etc.) |
| `public/sw-handlers.js` | Install, activate, fetch event handlers |
| `components/pwa-register.tsx` | SW registration on the client (`navigator.serviceWorker.register`) |
| `app/offline/page.tsx` | Offline fallback page served when network is unavailable |
| `app/manifest.ts` | Web App Manifest for PWA install prompt |

FFmpeg WASM core binaries are intercepted on first load and permanently stored in Cache Storage. Subsequent sessions run fully offline.

### D. UI & Component Architecture

Tailwind CSS v4 + CVA for variant management:

- **`components/ui/`**: Generic primitives (`Button`, `Card`, `Progress`) styled for the "Cinematic Dark Mode" aesthetic.
- **`components/media-converter/views/`**: Feature UI — strictly presentation only. All business logic lives in `hooks/`.
- **`app/styles/`**: Three CSS layers — `base-layer.css` (Tailwind resets), `shadcn-theme.css` (component theming), `shadcn-vars.css` (CSS custom properties).

### E. Kinematic Cursor System (`components/custom-cursor/`)

Replaces the OS cursor on non-touch devices:

- `use-cursor-state.ts` — spring physics state (`useSpring`, `useVelocity` from `motion/react`)
- `use-cursor-listeners.ts` — DOM event listeners (mousemove, mousedown, mouseup)
- `cursor-detection.ts` — `isTouchDevice()`, `checkClickable()`, `checkHoveringText()`
- `cursor-svg.tsx` — The SVG cursor shape with 3D tilt transforms

### F. Cookie Consent (`components/cookie-consent/`)

Self-contained GDPR compliance module:

- `CookieBanner` — floating bottom bar for initial consent
- `CookieSettingsModal` — granular preference dialog
- `CookieTriggerBtn` — reopens the settings modal
- `useCookieConsent` — state, persistence, handlers
- `cookie-utils.ts` — `setCookie`/`getCookie` primitives

---

## 4. Data Flow (Conversion Lifecycle)

```
User drops file
      │
      ▼
<UploadArea /> ──▶ useMediaFile (mime detection, MediaType classification)
      │
      ▼
<FormatSelector /> + <QualitySelector /> ──▶ local state
      │
      ▼
"Convert" click ──▶ useMediaConversion
      │
      ├──▶ sanitize filename
      ├──▶ ffmpeg.writeFile(name, ArrayBuffer)  [MEMFS]
      ├──▶ buildFFmpegArgs(format, quality, mediaType)
      ├──▶ ffmpeg.exec(args)  [Web Worker]
      │         │
      │         └──▶ useFFmpegProgress ──▶ <ProgressBar /> (isolated re-render)
      │
      ▼
ffmpeg.readFile(outputName)
      │
      ▼
Blob ──▶ Object URL ──▶ <ConversionSuccessCard /> ──▶ User downloads
```

---

## 5. Network & HTTP Headers

FFmpeg's multi-threaded WASM build requires `SharedArrayBuffer`, which mandates strict COOP/COEP headers:

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

These are applied globally in `next.config.ts`. **Do not remove them.**

The only server route is `GET /sw.js` (the Service Worker file, served as a static asset).

---

## 6. Testing Infrastructure (Vitest)

| Scope | Location | What's tested |
|---|---|---|
| FFmpeg arg builders | `core/utils/ffmpeg-args/*.test.ts` | Correct CLI args per format/quality |
| File validation | `core/utils/file-validation.test.ts` | MIME type mapping, size limits |
| Shared utilities | `core/utils.test.ts` | `formatFileSize`, filename sanitization |

Run with: `npm run test` or `npx vitest`

---

## 7. Key Dependency Rationale

| Package | Why |
|---|---|
| `@ffmpeg/ffmpeg` + `@ffmpeg/util` | Client-side media processing via WASM |
| `motion` (Framer Motion) | Spring physics for cursor, UI transitions |
| `class-variance-authority` | Type-safe component variant management |
| `@base-ui/react` | Headless accessible primitives (Radix alternative) |
| `lenis` | Smooth scroll provider |
| `clsx` + `tailwind-merge` | Safe Tailwind class composition (`cn()`) |
| `lucide-react` | Icon set |
| `vitest` | Unit testing (Vite-native, fast, browser-compatible) |

---

## 8. Extensibility (Agent Skills)

The `.agents/skills/` directory contains AI-assisted development workflows. This is an architectural choice for **AI-pair-programming compliance** — skills define quality checks (Knip, ESLint, code-review), UI engineering constraints, and refactoring patterns so that LLM agents maintain architectural compliance autonomously.
