---
id: shader-dna
name: WebGL 3D DNA Double Helix
layer: webgl
nature: Rhythm
platform: both
source: Native WebGL gl.POINTS 3D double helix (static VBO + depth bokeh)
---

# WebGL 3D DNA Double Helix (shader-dna)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-Three.js native WebGL 3D DNA Double Helix particle chain (`gl.POINTS`). At initialization, a pure function generates 3D `(x, y, z, type)` particles for both backbone strands and base-pair rungs and uploads them once to a static GPU VBO; each frame, the vertex shader handles steady rotation, tilt, and pointer parallax while perspective point sizing and additive blending establish crisp front-to-back depth.

Implementation:
1. Pure function `helixPositions(pairs = 44, rungsPerPair = 11)`:
   - Clamp `pairs` to `[4, 120]` and `rungsPerPair` to `[1, 20]`; total `count = pairs * (6 + rungsPerPair)`; return `{ vertices: Float32Array(count * 4), count }`.
   - Along `y` in `[-1.275, +1.275]` over `turns = 2.6` turns and `radius = 0.62`: for each pair, generate 3 slightly offset backbone particles at angle `ang` (`type = 0.0`) and 3 at `ang + Math.PI` (`type = 1.0`), plus `rungsPerPair` evenly interpolated base-pair rung particles between the two strands (`type = 0.5`).
2. Native WebGL pipeline & engineering constraints:
   - Upload VBO once with `gl.STATIC_DRAW`; enable `gl.BLEND` with `gl.blendFunc(gl.ONE, gl.ONE)`; draw in one call via `gl.drawArrays(gl.POINTS, 0, count)`.
   - Cap `DPR <= 1.5` and total pixels `<= 1,200,000`; wire `ResizeObserver`, `IntersectionObserver` (offscreen pause), and `visibilitychange` (background pause); `destroy()` deletes buffers/programs and actively calls `loseContext()`.
3. Vertex & fragment shaders:
   - Vertex shader: rotate in XZ by `u_time * 0.85 + (u_mouse.x - 0.5) * 2.2`, then tilt in XY by `-0.42 + (u_mouse.y - 0.5) * 0.65`; perspective projection `z = p.z + 2.95`, `proj = vec2(p.x / asp, p.y) * (1.72 / max(z, 0.3))`; base point size `12.5` for backbones and `7.5` for rungs, `gl_PointSize = clamp(base * u_dpr / max(z, 0.4), 1.6, 8.5)`; output depth weight `v_depth = clamp(1.0 - (z - 1.6) / 2.6, 0.18, 1.0)`.
   - Fragment shader: clip to a soft circular point sprite (`discard` when `dot(c, c) > 0.25`), color by `v_type` into fluorescent green (strand A), azure blue (strand B), and pale violet (rungs, brightness factor `0.68`), all multiplied by `v_depth` for front-to-back depth clarity.
4. Reduced-motion & fallback:
   - Under `prefers-reduced-motion: reduce`, render a single static frame at `t = 2.4s` without starting `rAF`; when WebGL is unsupported or context is lost, hide `<canvas>` and show the CSS gradient fallback.

Hard Constraints:
- Particle geometry must be uploaded once via `gl.STATIC_DRAW` and drawn in a single `gl.POINTS` call; never recompute coordinates in JS every frame.
- Must encode front/back depth using both point size and brightness—never render a flat, depthless point cloud.
- Never import Three.js; must implement DPR/pixel caps, dual offscreen/background pausing, and context disposal.

Acceptance Criteria:
- Two distinct colored backbone strands and base-pair rungs are clearly legible, rotating smoothly in 3D at a `~24°` tilt with bright foreground points and softer background points.
- Moving the mouse smoothly swings the helix view with `0.08` damping, remaining undistorted in widescreen containers.
- Scrolling out of view, backgrounding the tab, or enabling reduced motion halts `rAF`; unmounting leaks zero WebGL contexts.

## Do NOT Do

- Do NOT give backbone strands and base-pair rungs the same size and brightness — the structure blurs into an unreadable column of noise.
- Do NOT forget to clip the square corners of `gl_PointCoord` in the fragment shader — glowing squares ruin the soft molecular bokeh feel.
- Do NOT regenerate coordinates in JS every frame and call `bufferData` — it wastes CPU and GPU memory bandwidth.
