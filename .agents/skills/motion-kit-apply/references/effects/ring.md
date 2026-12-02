---
id: ring
name: Draggable 3D Ring Carousel
layer: 3d
nature: Direction
platform: both
source: True 3D cylindrical carousel (single-source angle + 0.96 friction handoff)
---

# Draggable 3D Ring Carousel (ring)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-Three.js Draggable 3D Ring Carousel. `N` cards are arranged into a true 3D circle via `rotateY(i * 360/N) translateZ(radius)`, while dragging, inertial coasting (`0.96`/frame decay), and auto-rotation all write to the same cumulative angle variable `--ring-a` for seamless transitions with zero jumps.

Implementation:
1. CSS 3D structure:
   - Outer stage `.ring-stage`: `perspective: 900px; display: grid; place-items: center; touch-action: pan-y; user-select: none;`.
   - Ring container `.ring`: `position: relative; transform-style: preserve-3d; transform: rotateY(var(--ring-a, 0deg)); cursor: grab;`.
   - Each card `.ring-item`: `position: absolute; transform: rotateY(calc(var(--i) * var(--step))) translateZ(var(--r));`.
2. Single-source-of-truth angle loop (`auto = 12`, `drag = 0.55`):
   - `pointerdown`: `dragging = true, vel = 0, lastX = e.clientX`, call `setPointerCapture`.
   - `pointermove`: `d = (e.clientX - lastX) * drag; angle += d; vel = d; lastX = e.clientX;`.
   - `pointerup` / `pointercancel`: `dragging = false`, release pointer capture.
   - `rAF` `tick(t)`: if `!dragging`, update `vel *= 0.96; angle += vel;`; when `|vel| < 0.02`, set `vel = 0` and advance `angle += auto * (dt / 1000) * 8` (clamp `dt <= 48ms` to prevent jumps after backgrounding); write `--ring-a`.

Hard Constraints:
- Auto-rotation and dragging must share the single `--ring-a` variable; never mix CSS `@keyframes` rotation with JS dragging.
- `dt` must be clamped (e.g., `<= 48ms`) to prevent sudden spin bursts when returning from a background tab.
- Under `prefers-reduced-motion: reduce`, do not start `rAF`; set all transforms to `none` and switch the container to `display: flex` horizontal layout so cards do not pile onto a single spot.

Acceptance Criteria:
- Six cards form an evenly spaced 3D ring rotating gently; horizontal dragging tracks the pointer, and a quick flick coasts with inertia before blending smoothly back into auto-rotation with zero angle jumps.
- Switching to a background tab for 10 seconds and returning produces no sudden spin burst.
- With reduced motion enabled, cards flatten automatically into a readable horizontal row.

## Do NOT Do

- Do NOT drive auto-rotation in CSS `@keyframes` and layer JS drag angles on top — releasing the drag will always jump.
- Do NOT only disable `transform` under `prefers-reduced-motion` without switching to `display: flex` — all cards will pile on top of one another.
- Do NOT set `touch-action: none` on the container — preserve `pan-y` for vertical page scrolling.
