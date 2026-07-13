# Design System & UI/UX Guidelines

This document outlines the core design principles, visual aesthetics, and interactive paradigms used across the application. It serves as a strict reference for human developers and AI agents to maintain consistency in styling, animations, and user experience.

---

## 1. Core Visual Identity
The application embraces a modern, cinematic "dark mode" aesthetic heavily inspired by physical materials (glass, light, film, and premium camera equipment).

- **Color Palette:** Deep, neutral darks (`zinc-950` backgrounds) contrasted with precise, semi-transparent white highlights. Pure black and stark white are avoided in favor of textured depth.
- **Typography:** Clean, legible sans-serif. We exclusively use **Vazirmatn** via `next/font` as the primary typeface. It is heavily optimized for Persian (RTL) text, ensuring proper baseline alignment and legibility.
- **Atmosphere:** Minimalist but highly tactile. UI elements should feel like physical objects reacting to light and environment.

---

## 2. Material & Lighting (Glassmorphism + Physics)
We avoid flat, lifeless UI components. Interactive elements (like format selection cards, dropdowns, and primary buttons) utilize a complex stack of CSS properties to simulate physical glass, inner reflections, and environmental noise.

### Active/Selected State Structure
When an element is selected or highly active, it should feel prominent, illuminated, and elevated:
- **Background:** `bg-gradient-to-br from-white/20 to-white/5`
- **Border/Ring:** `ring-1 ring-white/20` (Defines the outer edge against light backgrounds).
- **Shadows (Outer & Inner):** A combination of ambient occlusion drop shadow and a sharp inner highlight rim (e.g., `shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.4)]`).
- **Backdrop:** `backdrop-blur-2xl` for deep glass distortion behind the element.

### Inactive/Hover State Structure
Inactive elements are subtle but must react to user presence:
- **Background:** `bg-gradient-to-br from-white/[0.02] to-transparent`
- **Hover Transitions:** Smoothly transition to `hover:from-white/[0.08] hover:to-white/[0.02] hover:ring-white/10`.
- **Backdrop:** `backdrop-blur-xl`

---

## 3. Cinematic Film Grain (Noise)
To break up perfectly clean digital gradients and add a tactile, premium texture, primary interactive elements (like the main converter container or hero buttons) overlay a subtle SVG-based fractal noise filter.
- **Implementation:** An absolute positioned DOM node with `mix-blend-overlay`, ultra-low opacity (`0.03` to `0.06`), and a `background-image` using a data URI of an SVG `<feTurbulence>` filter.

---

## 4. Interactive Lighting (Spotlight Effect)
High-priority interactive surfaces feature a dynamic spotlight that follows the user's cursor, revealing the film grain texture and component depth as the mouse moves across it.
- **Implementation:** Achieved by tracking pointer coordinates (`onPointerMove`) and injecting them as CSS variables (`--pointer-x`, `--pointer-y`).
- **Styling:** A radial gradient mask or background positioned at those coordinates: `radial-gradient(circle 100px at var(--pointer-x) var(--pointer-y), rgba(255, 255, 255, 0.08), transparent 100%)`.

---

## 5. Optimized Progress Visuals & Motion
To maintain buttery smooth 60FPS visuals even during processor-intensive video transcoding tasks:
- **Decoupled Render Cycles**: Progress updates must never trigger full-page layout re-renders. Always encapsulate progress bar nodes and text labels within isolated, decoupled child state nodes.
- **CSS-Driven Transitions**: For high-frequency transitions (like the sliding progress percentage), prefer highly hardware-accelerated CSS properties (`transform`, `opacity`) or stable, low-overhead Framer Motion animations to avoid CPU bottlenecking.

---

## 6. Custom Cursor & Kinematics (`<CustomCursor />`)
The standard operating system cursor is hidden globally on fine-pointer devices and replaced with a highly kinetic, custom-built SVG cursor to elevate the immersive feel of the application.

### Motion & Performance
- **Zero-Lag Tracking:** The cursor tracks raw mouse coordinates instantly, relying on `motion/react` spring physics, ensuring a 1:1, fluid feel without rubber-banding on the primary pointer.
- **Velocity Tilting:** Using velocity tracking (`useVelocity`), the cursor subtly tilts and rotates (`rotateX`, `rotateY`, `rotateZ`) in 3D space based on the speed and direction of the user's mouse movement. It behaves like a physical object cutting through air.

### Context-Aware Morphing
The cursor reacts intelligently to the content it hovers over:
- **Clickable Elements:** The cursor scales up slightly (`scale: 1.1`) and rotates slightly to indicate an actionable target.
- **Text Elements:** When hovering over typography, the cursor rotates dynamically (e.g., `25deg`), mimicking the angle of a pen or a blade cutting through text.

### Physical Click Dynamics
Instead of scaling down flatly when clicked, the cursor simulates pressing into a physical surface:
- Upon `mousedown`, the bottom/rear edge of the cursor tilts UP towards the user, pivoting perfectly around its sharpest point (using precise `originX` and `originY` coordinates mapped to the SVG tip).

---

## 7. Localization & Layout Constraints (RTL)
This application is strictly designed for Persian users.
- **Directionality:** Always enforce `dir="rtl"` at the root.
- **Logical CSS Properties:** You MUST use logical properties for spacing and alignment to ensure layout resilience (e.g., `ms-` instead of `ml-`, `pe-` instead of `pr-`, `text-start` instead of `text-left`).
- **Typography Spacing Metrics:** Persian characters require slightly larger, comfortable line heights (`leading-relaxed` or `leading-loose`) and comfortable vertical padding compared to Latin characters to avoid text truncation on ascenders and descenders.

---

## Summary Checklist for New UI Components
Whenever an AI agent or developer implements new UI components, always ask:
1. **Depth:** Does it have depth? (Shadows, inner highlights, glassmorphism)
2. **Reactivity:** Does it react to light? (Hover spotlights, gradients)
3. **Tactility:** Does it feel physical? (Noise overlays, blur, motion)
4. **Kinematics:** Does the custom cursor understand it? (Proper interaction states)
5. **Localization:** Is it built using RTL-safe logical properties with comfortable line heights?
6. **Performance Isolation:** Does it avoid heavy state triggers during active conversions? (Decoupled progress visual rendering)
