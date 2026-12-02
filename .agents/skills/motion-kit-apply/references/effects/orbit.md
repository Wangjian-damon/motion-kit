---
id: orbit
name: 3D Orbital Satellites
layer: 3d
nature: Rhythm
platform: both
source: Pure CSS counter-rotated 3D orbit (zero JS)
---

# 3D Orbital Satellites (orbit)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a pure CSS (zero JS) 3D Orbital Satellites ecosystem where icons always face the viewer upright. Each satellite executes `rotateY(a) -> translateZ(r) -> rotateY(-a) -> rotateX(-tilt)` on a tilted `preserve-3d` plane, counter-rotating against both orbit angle and tilt angle so icons stay upright like Ferris wheel cabins.

Implementation:
1. Structure: `.orbit-stage` (`perspective: 700px`) > `.orbit` (`transform-style: preserve-3d; transform: rotateX(68deg)`) containing central `.orbit-core` and `N` `.orbit-sat` elements (`--i: 0..N-1`).
2. CSS counter-rotation keyframes (`14s` period, staggered evenly via negative `animation-delay`):
   - `@keyframes orbit-go`:
     `from { transform: rotateY(0deg) translateZ(var(--r, 92px)) rotateY(0deg) rotateX(-68deg); }`
     `to   { transform: rotateY(360deg) translateZ(var(--r, 92px)) rotateY(-360deg) rotateX(-68deg); }`
   - `.orbit-sat`: `position: absolute; animation: orbit-go 14s linear infinite; animation-delay: calc(var(--i, 0) * (-14s / var(--n, 4)));`.
   - `.orbit-core`: `transform: rotateX(-68deg);`.
3. Reduced-motion fallback:
   - `@media (prefers-reduced-motion: reduce)`: `.orbit { display: flex; gap: 10px; transform: none; }` and `.orbit-sat, .orbit-core { position: static; animation: none; transform: none; }`.

Hard Constraints:
- Must include counter-rotations `rotateY(-360deg)` and `rotateX(-68deg)` so satellites and core remain forward-facing without mirroring or flattening.
- Must use negative `animation-delay` to divide phase angles evenly so satellites populate the orbit on frame 1.
- Under `prefers-reduced-motion: reduce`, must flatten into a horizontal `flex` row.

Acceptance Criteria:
- Four icons orbit smoothly around the center core along a 3D elliptical track, facing the viewer cleanly without mirroring at front, back, left, or right positions.
- Zero JS and zero `rAF`; enabling reduced motion flattens items into a crisp row of icons.

## Do NOT Do

- Do NOT calculate `sin/cos` every frame in JS to fake a 2D orbit — pure CSS 3D natively handles perspective depth scaling and occlusion.
- Do NOT omit `rotateY(-360deg)` — satellites will flip horizontally (mirror) when passing behind the orbit.
- Do NOT only pause animation under `prefers-reduced-motion` without changing layout — satellites can stop hidden behind the center core.
