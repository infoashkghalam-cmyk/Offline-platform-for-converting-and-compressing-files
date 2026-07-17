# 🎬 Offline Media Converter & Compressor (مبدل و فشرده‌ساز رسانه)

A powerful, privacy-focused, purely **client-side** media converter and compressor. Built with Next.js 15 and FFmpeg.wasm — all processing happens directly in the browser. No servers, no uploads, no data collection. The interface is designed exclusively for Persian speakers (RTL) with a highly polished, cinematic dark aesthetic and physics-based interactions.

---

## ✨ Key Features

- **🔒 Privacy-First (Zero Uploads)** — All conversions happen entirely in the browser via FFmpeg.wasm. Files never leave the device.
- **📦 Offline-First PWA** — Installable as a Progressive Web App. FFmpeg WASM binaries are permanently cached after first load via Service Worker. Works fully offline.
- **⚡ Shared Singleton WASM Context** — A single shared FFmpeg instance eliminates dual-load states and memory races.
- **🧹 Automatic WASM Memory Management** — Object URLs are revoked after each WASM binary load to guarantee zero memory leaks.
- **🎯 Decoupled Progress Rendering** — Progress indicators update at full FFmpeg speed without triggering full UI re-renders, maintaining a smooth 60FPS.
- **🌑 Cinematic Dark UI** — Deeply tactile, physics-based glassmorphic interface with dynamic spotlight effects, noise overlays, and reactive components.
- **🖱️ Kinematic Custom Cursor** — SVG cursor powered by `motion/react` springs: morphs on hover, tilts based on velocity, physically reacts to clicks.
- **🌐 Persian Localization (RTL)** — Fully optimized for right-to-left reading with the `Vazirmatn` typeface and Persian numeral support.
- **🍪 GDPR Cookie Consent** — Built-in cookie consent module (banner + settings modal) — no third-party analytics.

### Supported Formats

| Media Type | Formats |
|---|---|
| **Video** | MP4, WEBM, MKV, AVI |
| **Audio** | MP3, WAV, AAC, OGG, FLAC, M4A |
| **Image** | JPEG, PNG, WEBP, GIF |

> **Note:** PNG alpha-channel flattening is automatically applied before JPEG encoding to avoid transparent-background artifacts.

---

## 🛠 Tech Stack

| Category | Technology |
|---|---|
| **Framework** | Next.js 15 (App Router) + React 19 |
| **Media Engine** | `@ffmpeg/ffmpeg` + `@ffmpeg/util` (WebAssembly, multi-threaded) |
| **Styling** | Tailwind CSS v4 + custom CSS layers |
| **Animations** | `motion/react` (Framer Motion v12) |
| **UI Components** | Shadcn UI (customized), `@base-ui/react` (headless), CVA |
| **Typography** | `next/font/google` — Vazirmatn |
| **Smooth Scroll** | Lenis |
| **Testing** | Vitest |
| **PWA** | Custom Service Worker (Cache API) |

---

## 🚀 Getting Started

### Prerequisites

- Node.js v20+
- npm

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Verify baseline with unit tests
npm run test

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Important:** The app requires `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` headers (set in `next.config.ts`) for FFmpeg's SharedArrayBuffer multi-threading to work. These are applied automatically in development.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run test` | Run Vitest unit tests |
| `npm run lint` | ESLint |
| `npm run clean` | Clean Next.js build cache |

---

## 📁 Project Structure

```
.
├── app/                        # Next.js App Router
│   ├── styles/                 # CSS layers (base, shadcn-theme, shadcn-vars)
│   ├── layout.tsx              # Root layout (RTL, fonts, providers)
│   ├── page.tsx                # Main converter page
│   ├── manifest.ts             # PWA manifest
│   └── offline/page.tsx        # Offline fallback (PWA)
│
├── components/
│   ├── media-converter/        # Core feature: conversion engine + UI
│   │   ├── core/               # Types, constants, utilities, FFmpeg arg builders
│   │   ├── hooks/              # useFFmpegContext, useMediaConversion, etc.
│   │   └── views/              # Upload area, format/quality selectors, editor panel
│   ├── custom-cursor/          # Kinematic SVG cursor (motion/react spring physics)
│   ├── cookie-consent/         # GDPR consent banner + settings modal
│   ├── ui/                     # Generic Shadcn-based UI primitives
│   └── pwa-register.tsx        # Service Worker registration
│
├── public/
│   ├── sw.js                   # Service Worker entry
│   ├── sw-constants.js         # Cache name constants
│   └── sw-handlers.js          # Fetch/install/activate handlers
│
├── .agents/skills/             # AI agent skill definitions
├── plans/                      # Historical implementation plan archive (018 plans)
├── AGENTS.md                   # AI agent behavioral guidelines (read this first)
├── ARCHITECTURE.md             # System architecture & data flow
└── DESIGN.md                   # UI/UX design system & visual guidelines
```

---

## 🏗 Architecture Overview

The application is a **Privacy-First, Offline-First Client-Side SPA**:

1. **User drops a file** → File is read as `ArrayBuffer` in the browser
2. **FFmpeg.wasm** writes it to an in-memory virtual filesystem (MEMFS)
3. **FFmpeg executes** in a Web Worker (no UI blocking)
4. **Output file** is read from MEMFS → converted to a Blob → downloadable Object URL
5. **Service Worker** caches FFmpeg WASM binaries permanently after first download

See [`ARCHITECTURE.md`](./ARCHITECTURE.md) for the full deep dive.

---

## 🤖 AI Agent Guidelines

If you are an AI agent contributing to this repository:

1. **Read [`AGENTS.md`](./AGENTS.md)** — behavioral rules, code standards, and architectural constraints
2. **Read [`DESIGN.md`](./DESIGN.md)** — visual design system and RTL rules
3. **Use `codebase-memory-mcp`** for code discovery before grepping
4. **Run `npm run test`** after modifying any core utilities or FFmpeg arg builders
5. **Never** upload files to external servers or introduce backend dependencies
