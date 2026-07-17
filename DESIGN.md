# Design System & UI/UX Guidelines

This document outlines the core design principles, visual aesthetics, and interactive paradigms used across the application. It serves as a strict reference for human developers and AI agents to maintain consistency in styling, animations, and user experience.

---

## 1. Core Visual Identity

The application embraces a modern, cinematic **"dark mode"** aesthetic heavily inspired by physical materials — glass, light, film grain, and premium camera equipment.

| Token | Value / Rule |
|---|---|
| Background | `zinc-950` (deep neutral dark) — avoid pure black |
| Surface | Semi-transparent whites (`white/[0.04]` to `white/20`) |
| Accent highlights | `white/20` to `white/40` — never pure white |
| Typography | **Vazirmatn** exclusively (via `next/font/google`) |
| Directionality | `dir="rtl"` on `<html>` — Persian-first |
| Spacing | Logical CSS properties only (`ms-`, `me-`, `ps-`, `pe-`) |

**Atmosphere:** Minimalist but highly tactile. UI elements should feel like physical objects reacting to light and environment. Every surface has depth; nothing is flat.

---

## 2. Material & Lighting System (Glassmorphism + Physics)

We avoid flat, lifeless UI. Interactive elements use a layered CSS stack to simulate physical glass, inner reflections, and environmental noise.

### Active / Selected State

```css
/* Use these classes together for "active glass" feel */
background: bg-gradient-to-br from-white/20 to-white/5;
border:      ring-1 ring-white/20;
shadow:      shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.4)];
backdrop:    backdrop-blur-2xl;
```

### Inactive / Hover State

```css
background: bg-gradient-to-br from-white/[0.02] to-transparent;
/* On hover: */
background: hover:from-white/[0.08] hover:to-white/[0.02];
border:     hover:ring-white/10;
backdrop:   backdrop-blur-xl;
```

### Transition Rule

All state transitions must use smooth, eased transitions. Prefer `transition-all duration-200 ease-out` as the baseline.

---

## 3. Cinematic Film Grain (Noise Texture)

To break up clean digital gradients and add premium tactile texture, primary interactive surfaces overlay a subtle SVG-based fractal noise.

**Implementation:**
```tsx
// Absolute-positioned DOM node inside the container
<div
  className="pointer-events-none absolute inset-0 mix-blend-overlay"
  style={{
    opacity: 0.04,
    backgroundImage: `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`,
  }}
/>
```

- Opacity range: `0.03` to `0.06` — adjust by surface prominence
- Always use `mix-blend-overlay` (never `multiply` or `screen`)
- Never apply to text or icon containers

---

## 4. Interactive Lighting (Cursor Spotlight Effect)

High-priority interactive surfaces feature a dynamic spotlight that follows the cursor, revealing depth and grain texture.

**Implementation:**
```tsx
const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--pointer-x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--pointer-y', `${e.clientY - rect.top}px`);
};

// CSS:
// background: radial-gradient(
//   circle 100px at var(--pointer-x) var(--pointer-y),
//   rgba(255,255,255,0.08),
//   transparent 100%
// );
```

Apply to: main converter container, format selection cards, primary action buttons.
Do **not** apply to small utility elements (checkboxes, tags, labels).

---

## 5. Optimized Progress Visuals & Motion

To maintain 60FPS during processor-intensive video transcoding:

- **Decoupled Render Cycles**: Progress bar nodes (`<ProgressBar />`, percentage labels) must live in isolated leaf components, never as children of the main converter panel. See `use-ffmpeg-progress.ts`.
- **CSS-Driven Transitions**: For high-frequency updates (sliding progress percentage), prefer hardware-accelerated CSS (`transform`, `opacity`). Avoid layout-triggering properties (`width`, `height`, `top`, `left`).
- **Framer Motion**: Use `motion/react` springs for entrance/exit animations. Keep `stiffness` high and `damping` moderate for snappy-but-physical feel.

```tsx
// Correct: hardware-accelerated progress
<motion.div style={{ scaleX: progressFraction, transformOrigin: 'left' }} />

// Wrong: forces layout recalc
<div style={{ width: `${progress}%` }} />
```

---

## 6. Custom Cursor & Kinematics (`<CustomCursor />`)

The OS cursor is hidden globally on `pointer: fine` devices and replaced with a kinematic SVG cursor.

### Motion & Performance

| Property | Implementation |
|---|---|
| Position tracking | Raw `mousemove` → `useSpring` (high stiffness, no lag) |
| Velocity | `useVelocity(springX/Y)` → controls tilt amount |
| 3D tilt | `rotateX`, `rotateY`, `rotateZ` — behaves like a blade cutting through air |
| Render cycle | Bypasses React state — driven by Framer Motion's internal RAF loop |

### Context-Aware Morphing

| Hovered element | Cursor behavior |
|---|---|
| Default | Default SVG shape, no transform |
| Clickable (`button`, `a`, `[role=button]`) | `scale: 1.1`, slight rotation |
| Text nodes (`p`, `h1-h6`, `span`) | `rotate: 25deg` (pen/blade metaphor) |
| During `mousedown` | Bottom edge tilts UP — simulates pressing into surface |

### Detection Utilities (`cursor-detection.ts`)

- `isTouchDevice()` — disables custom cursor on touch/mobile
- `checkClickable(el)` — traverses DOM up to detect interactive ancestors
- `checkHoveringText(el)` — detects text node containers

---

## 7. Typography

All typography is served via `next/font/google` to prevent CLS and ensure RTL rendering.

| Property | Value |
|---|---|
| Font family | `Vazirmatn` — exclusively |
| Fallback | `sans-serif` |
| Persian line height | `leading-relaxed` or `leading-loose` — avoids ascender/descender clipping |
| Font weight range | 100–900 (loaded as variable font) |
| `lang` attribute | `fa` on `<html>` |

**Never** use:
- Browser default `font-family` (Times, Arial, Georgia)
- Latin-optimized fonts (Inter, Geist, Roboto) as primary typeface
- Hard-coded pixel `line-height` that doesn't account for Persian metrics

---

## 8. Localization & Layout Constraints (RTL)

This application is strictly designed for Persian (Farsi) users.

### Rules

| Do ✅ | Don't ❌ |
|---|---|
| `ms-4` (margin-start) | `ml-4` (margin-left) |
| `pe-3` (padding-end) | `pr-3` (padding-right) |
| `text-start` | `text-left` |
| `border-s` | `border-l` |
| `start-0` | `left-0` |
| `dir="rtl"` on root | `direction: rtl` in local CSS |

### Persian Numerals

Where displaying progress, file sizes, or counts to users — prefer Persian digits (۰۱۲۳۴۵۶۷۸۹). Use the `toPersianDigits()` utility in `core/utils.ts`.

---

## 9. Color System & State Tokens

Avoid arbitrary Tailwind colors. Derive all interactive colors from the following semantic tokens:

```
Surface base:         bg-white/[0.03]
Surface hover:        bg-white/[0.07]
Surface active:       bg-white/20
Border default:       border-white/[0.08]
Border hover:         border-white/10
Border active:        ring-white/20
Text primary:         text-white
Text secondary:       text-white/60
Text muted:           text-white/30
Destructive:          text-red-400 / bg-red-500/10
Success:              text-emerald-400 / bg-emerald-500/10
```

---

## 10. Summary Checklist for New UI Components

Before marking any UI work as done, verify:

1. **Depth** — Does it have shadows, inner highlights, glassmorphism?
2. **Reactivity** — Does it react to light? (Hover spotlight, gradient transitions)
3. **Tactility** — Does it feel physical? (Noise overlay, blur, spring motion)
4. **Kinematics** — Does the custom cursor understand it? (Correct interaction class)
5. **Localization** — RTL-safe logical properties? Vazirmatn font? Persian line heights?
6. **Performance Isolation** — Does it avoid heavy state triggers during active conversions?
7. **Contrast** — Is text readable at `text-white/60` on `zinc-950` backgrounds? (WCAG AA)
