---
id: mgrid
name: Magnetic Repulsion Dot Grid
layer: fun
nature: Weight
platform: web
source: Interactive kinetic dot field (quadratic repulsion falloff + zero boundary snap)
---

# Magnetic Repulsion Dot Grid (mgrid)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-WebGL, zero-library desktop Magnetic Repulsion Dot Grid. A pure function `repelOffset(dx, dy, radius = 90, max = 16)` computes each dot's push-away displacement via quadratic falloff `(1 - d/radius)²`, driven by container-level measurement so both displacement and slope reach zero smoothly at the radius edge.

Implementation:
1. Pure function `repelOffset(dx, dy, radius = 90, max = 16)`:
   - `d = Math.hypot(dx, dy)`; if `d >= radius || d === 0`, return `{ x: 0, y: 0 }` (prevent division by zero).
   - `strength = (1 - d / radius) ** 2`; `k = (strength * max) / d`;
   - Return `{ x: dx * k, y: dy * k }` (strictly directed away from the pointer, magnitude `<= max`).
2. Container & grid layout:
   - Capability gate: render a static dot grid with no listeners under `prefers-reduced-motion: reduce` or coarse-pointer devices.
   - Lay out `5x8` to `8x12` circular dots (`4–6px` diameter each) using CSS Grid with `transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1)`.
3. Pointer interaction:
   - Batch `pointermove` with `rAF` (at most once per frame): read only the container rect or cached dot resting centers `(bx, by)`, compute `dx = bx - pointerX, dy = by - pointerY`, invoke `repelOffset`, and write `transform: translate3d(x, y, 0)`.
   - On `pointerleave` / `pointercancel`: reset all dots to `translate3d(0, 0, 0)`.

Hard Constraints:
- Must use quadratic falloff `(1 - d/radius)²` so both displacement and its derivative converge to zero at the radius boundary.
- `d === 0` and `d >= radius` must safely return `{ x: 0, y: 0 }` and never produce `NaN`.
- Never call `getBoundingClientRect()` per dot inside the `pointermove` loop.
- Keep a static dot grid with zero JS computation under `prefers-reduced-motion: reduce` and on touch devices.

Acceptance Criteria:
- Sweeping the cursor across the grid smoothly parts dots within `90px` into a circular ripple with no abrupt edge kink; leaving returns all dots gently to rest.
- `repelOffset(0, 0)` returns `{0, 0}`; `repelOffset(100, 0, 90, 16)` returns `{0, 0}`; push magnitude never exceeds `16px`.
- Under reduced motion, the grid remains static and legible with zero console errors.

## Do NOT Do

- Do NOT import Three.js or a Canvas physics engine just for a small localized dot grid.
- Do NOT render 1,000 DOM dots across a screen — keep a single interactive region within 40–100 dots for smooth performance.
- Do NOT use linear falloff `1 - d/r` — it creates a harsh discontinuity at the radius edge.
