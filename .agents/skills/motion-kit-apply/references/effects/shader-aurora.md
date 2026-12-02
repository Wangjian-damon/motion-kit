---
id: shader-aurora
name: WebGL Liquid Silk Aurora
layer: webgl
nature: Material
platform: both
source: Inigo Quilez domain-warping FBM (native WebGL, 0KB Three.js)
---

# WebGL Liquid Silk Aurora (shader-aurora)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-Three.js native WebGL Liquid Silk Aurora background. A single fullscreen triangle and a 2D Simplex Noise domain-warped 5-octave FBM fragment shader render flowing silk aurora, paired with `DPR <= 1.5` capping, dual offscreen/background frame pausing, full context disposal on unmount, and a CSS gradient fallback.

Implementation:
1. Pure canvas sizing function `canvasSize(cssW, cssH, dpr, cap = 1.5, maxPixels = 1200000)`:
   - `s = Math.min(dpr > 0 ? dpr : 1, cap)`; if `cssW * s * cssH * s > maxPixels`, scale `s` down proportionally by `Math.sqrt(maxPixels / px)`; return integer width and height (minimum `1x1`).
2. Native WebGL 1 pipeline (`powerPreference: 'low-power', depth: false, stencil: false, antialias: false`):
   - Vertex shader draws one fullscreen triangle `[-1,-1, 3,-1, -1,3]` via a single `drawArrays(TRIANGLES, 0, 3)`.
   - Fragment shader (guarded with `highp`/`mediump` precision macros): implement 2D simplex noise and 5-octave `fbm(p)`; compute smoothed pointer UV perturbation `md = exp(-dot(m, m) * 7.0)`; domain warp `q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t))`; `n = fbm(p + 1.7 * q + md * 0.55 + vec2(t * 0.6, -t * 0.3))`; blend smoothly via `smoothstep` across blue, purple, bright green, and deep dark base tones.
3. Engineering guards & degradation:
   - Pre-paint the container with a matching multi-layer CSS radial gradient as first-frame and fallback surface; `<canvas>` starts at `opacity: 0` and fades in after its first rendered frame.
   - `IntersectionObserver` cancels `rAF` immediately when offscreen and resumes on re-entry; `visibilitychange` pauses when backgrounded.
   - Listen to `webglcontextlost` (`preventDefault()` and fall back cleanly to the CSS gradient).
   - Under `prefers-reduced-motion: reduce`, render a single static frame at `u_time = 12.0` without starting `rAF`.
   - `destroy()` disconnects all observers, calls `gl.deleteBuffer` / `gl.deleteProgram` / `gl.getExtension('WEBGL_lose_context')?.loseContext()`, and removes `<canvas>`.

Hard Constraints:
- Never import Three.js, PixiJS, or any third-party WebGL framework.
- Must apply dual capping on `DPR <= 1.5` and total pixel count `<= 1,200,000`.
- Must implement `IntersectionObserver` offscreen pause, `visibilitychange` background pause, and WebGL context disposal.
- Must provide a static CSS gradient fallback so unavailable WebGL or lost contexts never show a black screen.

Acceptance Criteria:
- Renders continuous silk-like multicolored aurora waves with smooth pointer fluid disturbance (`0.08` viscous damping).
- Scrolling the section out of view or switching browser tabs immediately halts `rAF`.
- Blocking WebGL or triggering `webglcontextlost` seamlessly displays the CSS gradient backdrop with zero errors or black screens.
- Under reduced motion, renders a single formed static aurora frame with zero ongoing CPU/GPU load.

## Do NOT Do

- Do NOT import Three.js just to render a fullscreen 2D fragment shader — 99% of its code is unnecessary overhead.
- Do NOT set `canvas.width = w * devicePixelRatio` uncapped on 3x high-DPI screens — it quickly causes thermal throttling and frame drops.
- Do NOT forget to release the WebGL context on unmount — a few SPA page transitions will exhaust the browser's context limit and turn canvases black.
