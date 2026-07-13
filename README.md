# 🎬 Client-Side Media Converter (مبدل رسانه)

A powerful, privacy-focused, purely client-side media converter application. Built with Next.js and FFmpeg.wasm, it processes all media directly in the browser, ensuring user data never leaves their device. The interface is specifically designed for Persian speakers (RTL) featuring a highly polished, cinematic dark aesthetic with physics-based interactions.

## ✨ Key Features

- **Privacy-First (Zero Uploads):** All file conversions happen entirely in the browser using FFmpeg.wasm. No servers, no data collection.
- **Shared Singleton Wasm Context:** Restructured engine runs off a single shared instance of WebAssembly, avoiding dual-load states and memory races.
- **Wasm Resource Garbage Collection:** Automatic garbage collection and Object URL revocation for WASM blobs to guarantee zero memory leaks on repeated loads.
- **Decoupled Progress & Responsive Rendering:** Rendering layout nodes during conversion is highly optimized. Progress indicators update dynamically without triggering full UI component tree re-renders, yielding an flawless 60FPS interaction rate.
- **Cinematic Dark UI:** A deeply tactile, physics-based glassmorphic interface featuring dynamic spotlight effects, noise overlays, and reactive components.
- **Kinematic Custom Cursor:** A custom SVG cursor powered by `motion/react` that morphs, tilts based on velocity, and physically reacts to clickable elements and typography.
- **Persian Localization (RTL):** Fully optimized for Right-to-Left (RTL) reading with the beautiful `Vazirmatn` typeface.
- **Comprehensive Format Support:**
  - **Video:** MP4, WEBM, MKV, AVI
  - **Audio:** MP3, WAV, AAC, OGG, FLAC, M4A
  - **Image:** JPEG, PNG, WEBP, GIF (Includes alpha-channel flattening to solid backgrounds for transparent images)
- **Offline-First Capabilities:** Heavy assets like the FFmpeg core binaries are aggressively cached using the browser's Cache API to support offline conversions.

---

## 🛠 Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19
- **Media Engine:** `@ffmpeg/ffmpeg` & `@ffmpeg/util` (WebAssembly)
- **Testing:** Vitest
- **Styling:** Tailwind CSS v4, custom CSS modules for base layers & shadcn overrides
- **Animations:** `motion/react` (Framer Motion)
- **UI Components:** Customized Shadcn UI, Headless (`@base-ui/react`), Class Variance Authority (`cva`)
- **Typography:** `next/font` (Vazirmatn)

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v20+ recommended)
- npm or pnpm

### Installation

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```

2. Run unit tests to verify the baseline:
   ```bash
   npm run test
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

- `/app`: Next.js App Router (Pages, Layouts, Global Styles).
- `/components/media-converter`: The core business logic, FFmpeg integration, test suites, and converter UI components.
- `/components/custom-cursor`: The velocity-based cinematic cursor implementation.
- `/components/ui`: Highly customized Shadcn UI components.
- `/hooks`: Shared React hooks.
- `/agent-skills`: A dedicated directory containing AI agent workflows and behavioral guidelines for codebase contributions.

---

## 🤝 AI Agent Guidelines
If you are an AI assistant contributing to this repository, you **MUST** read and adhere to `AGENTS.md` and `DESIGN.md` before writing any code. All modifications must be verified against the Vitest unit tests (`npm run test`).
