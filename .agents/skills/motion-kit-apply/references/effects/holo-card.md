---
id: holo-card
name: 3D Holographic Foil Card
layer: 3d
nature: Material
platform: both
source: Collectible holographic foil / Apple Card (coupled 3D tilt + diffraction grating)
---

# 3D Holographic Foil Card (holo-card)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-dependency 3D Holographic Foil Card. A pure function synchronously maps normalized pointer coordinates `(nx, ny)` into 7 optical CSS variables—3D card tilt `(rx, ry)`, rainbow diffraction grating angle & background offset, and specular hotspot position—combining a `color-dodge` diffraction foil layer, an `overlay` specular spot, and `translateZ(24px)` embossed content to reproduce a physical holographic collectible card.

Implementation:
1. Pure function `holoLight(nx, ny, maxTilt = 16)`:
   - Clamp `nx, ny` to `[0, 1]` (fallback `0.5` if invalid), `dx = nx - 0.5`, `dy = ny - 0.5`.
   - Return `{ rx: -dy * 2 * maxTilt, ry: dx * 2 * maxTilt, gx: nx * 100, gy: ny * 100, bgX: 50 + dx * 60, bgY: 50 + dy * 60, angle: 115 + dx * 90 - dy * 45 }`.
2. CSS 3-layer optical & true 3D structure (outer wrapper `perspective: 900px`):
   - Card body: `transform-style: preserve-3d; transform: rotateX(var(--holo-rx, 0deg)) rotateY(var(--holo-ry, 0deg));`, default `transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1)`, active state `transition-duration: 70ms`.
   - `::before` rainbow diffraction foil: `repeating-linear-gradient(var(--holo-ang), ...)` cycling cyan-green/sky-blue/violet/pink, `background-size: 240% 240%`, `background-position: var(--holo-bgx) var(--holo-bgy)`, `mix-blend-mode: color-dodge`, resting `opacity: 0.24`, active `opacity: 0.72`, `pointer-events: none`.
   - `::after` specular hotspot: `radial-gradient(circle at var(--holo-gx) var(--holo-gy), rgba(255,255,255,0.42), transparent 64%)`, `mix-blend-mode: overlay`, active `opacity: 1`, `pointer-events: none`.
   - Inner text/badge container: `transform: translateZ(24px)` for embossed parallax.
3. Pointer synchronization & reduced-motion:
   - `pointermove` reads normalized coordinates, writes all CSS variables, and adds `.is-active`; `pointerleave` resets to `(0.5, 0.5)` and removes `.is-active`.
   - Under `prefers-reduced-motion: reduce`, disable tilt and specular hotspot while retaining a subtle static foil sheen (`opacity: 0.25`).

Hard Constraints:
- Tilt angles, diffraction grating angle/offset, and specular hotspot must all be derived synchronously from the same pointer coordinates—never split into unrelated animations.
- Both optical pseudo-elements must set `pointer-events: none` and use `color-dodge` and `overlay` blend modes respectively to preserve dark-background text contrast.
- Never import Three.js or external image masks.

Acceptance Criteria:
- Hovering and gliding across the card makes 3D tilt track the pointer smoothly while rainbow grating sweeps across the surface, the white specular hotspot hugs the cursor, and inner text displays subtle embossed parallax.
- Moving off the card settles smoothly back to flat over `320ms` as diffraction recedes to its restrained resting state.
- With reduced motion enabled, the card remains flat and still with subtle static sheen and crisp, legible text.

## Do NOT Do

- Do NOT make the rainbow foil an opaque normal layer sitting over the text — text contrast will collapse immediately.
- Do NOT keep the `320ms` slow transition active during `pointermove` — if the highlight trails half a second behind a fast sweep, the feel becomes sluggish and sticky.
- Do NOT forget to reset on `pointerleave` — leaving the card permanently tilted after the cursor exits looks broken.
