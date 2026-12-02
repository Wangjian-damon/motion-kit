---
id: sphere
name: 3D Fibonacci Dot Sphere
layer: 3d
nature: Material
platform: both
source: Fibonacci golden-angle equal-area sphere lattice (pure CSS preserve-3d)
---

# 3D Fibonacci Dot Sphere (sphere)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-WebGL / zero-Three.js pure CSS 3D Fibonacci Dot Sphere. A pure function computes spherical coordinates via Archimedes equal-height slicing `y = 1 - 2i/(n-1)` and the golden angle `π(3 - √5)`, placing dots in a `preserve-3d` container using the strict transform order `rotateY(lon) rotateX(lat) translateZ(r)` under uniform rotation.

Implementation:
1. Pure function `spherePoint(i, count)`:
   - `golden = Math.PI * (3 - Math.sqrt(5))`; `n = Math.max(count - 1, 1)`.
   - `y = 1 - (i / n) * 2`; `r = Math.sqrt(Math.max(0, 1 - y * y))`; `theta = i * golden`.
   - `x = Math.cos(theta) * r`; `z = Math.sin(theta) * r`.
   - Return `lat = Math.asin(y) * 180 / Math.PI` (degrees) and `lon = Math.atan2(x, z) * 180 / Math.PI` (degrees).
2. DOM & CSS 3D:
   - Outer stage `.sphere-stage`: `perspective: 680px; display: grid; place-items: center;`.
   - Sphere container `.sphere`: `position: relative; width: 0; height: 0; transform-style: preserve-3d; animation: sphere-spin 18s linear infinite;`.
   - Generate `count` (`80–140` recommended) `.sphere-dot` elements: `position: absolute; width: 4px; height: 4px; border-radius: 50%; margin: -2px; transform: rotateY(var(--lon)) rotateX(var(--lat)) translateZ(var(--r));`.
   - `@keyframes sphere-spin { from { transform: rotateX(-14deg) rotateY(0deg); } to { transform: rotateX(-14deg) rotateY(360deg); } }`.

Hard Constraints:
- Must use equal-height slicing + golden angle; double lat/lon loops are strictly forbidden (they cluster heavily at the poles).
- CSS transform order must strictly be `rotateY(lon) rotateX(lat) translateZ(r)` and must not be reordered.
- `count === 1` must never produce `NaN`.
- Under `prefers-reduced-motion: reduce`, stop rotation and collapse flat to resting origin.

Acceptance Criteria:
- Visual dot density is completely uniform across poles and equator with no meridian bunching.
- Converting any point's `(lat, lon)` back to 3D Cartesian coordinates yields unit length `1` (error `< 1e-6`).
- Zero Canvas/WebGL contexts created; completely static and reset under reduced motion.

## Do NOT Do

- Do NOT pull in Three.js or WebGL just to draw a 100-dot decorative sphere.
- Do NOT loop uniformly over `lat` angles — dots will pile into dense white clumps at both poles while leaving the equator sparse.
- Do NOT stuff more than 500 DOM nodes into one sphere — 80–150 dots keeps both aesthetics and 60fps.
