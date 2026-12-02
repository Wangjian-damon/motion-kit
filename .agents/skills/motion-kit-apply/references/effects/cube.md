---
id: cube
name: Pure CSS 3D Rotating Cube
layer: fun
nature: Material
platform: both
source: Pure CSS preserve-3d 6-face geometric cube (zero JS)
---

# Pure CSS 3D Rotating Cube (cube)

## Framework-Agnostic Implementation Spec

Implement a pure CSS (zero JS / zero WebGL) 3D self-rotating translucent cube (CSS 3D Cube).

Core Principle: Derive the half-edge length --h: calc(var(--cube-size) / 2) from a single variable --cube-size, rotate 6 faces toward 6 orientations and push each out by translateZ(var(--h)), then continuously spin the preserve-3d container 360deg on two axes.

Implementation:
1. HTML: .cube-stage > .cube > 6 faces (front / back / right / left / top / bottom).
2. CSS geometry:
   - .cube-stage { perspective: 600px; display: grid; place-items: center; }
   - .cube {
       --cube-size: 64px; --h: calc(var(--cube-size) / 2);
       width: var(--cube-size); height: var(--cube-size); position: relative;
       transform-style: preserve-3d;
       animation: cube-spin 12s linear infinite;
     }
   - .cube-face {
       position: absolute; inset: 0; border-radius: 6px;
       border: 1px solid rgba(184,255,61,0.45); background: rgba(184,255,61,0.08);
       display: grid; place-items: center;
     }
   - Six-face positioning:
     front: translateZ(var(--h));
     back: rotateY(180deg) translateZ(var(--h));
     right: rotateY(90deg) translateZ(var(--h));
     left: rotateY(-90deg) translateZ(var(--h));
     top: rotateX(90deg) translateZ(var(--h));
     bottom: rotateX(-90deg) translateZ(var(--h));
   - @keyframes cube-spin {
       from { transform: rotateX(-20deg) rotateY(0deg); }
       to   { transform: rotateX(340deg) rotateY(360deg); }
     }
3. Reduced motion: @media (prefers-reduced-motion: reduce) { .cube { animation: none; transform: rotateX(-22deg) rotateY(32deg); } }

Hard Constraints:
- Half-edge offset must be automatically computed from --cube-size / 2; never hardcode pixel values that split open when resized.
- Keyframe start-to-end angle delta must be strictly an integer multiple of 360deg for seamless looping.
- Under prefers-reduced-motion: reduce, stop spinning and rest at a static isometric angle.

Acceptance Criteria:
- All six faces join seamlessly and spin smoothly on two axes at 12 seconds per revolution with zero loop jump.
- Changing --cube-size to any value (such as 48px / 96px) keeps all six faces tightly sealed.
- Enabling reduced motion rests at a crisp static 3D angle.

## Do NOT Do

- Do NOT import Three.js just to render a small rotating cube.
- Do NOT hardcode `translateZ(32px)` — changing the cube size will immediately break all six faces apart.
- Do NOT let the rotation delta from `0%` to `100%` deviate from a multiple of `360deg` — it will visibly jump every 12 seconds.
