---
id: shader-particles
name: WebGL 3D Spiral Nebula Particles
layer: webgl
nature: Weight
platform: both
source: Native WebGL gl.POINTS 3D spiral galaxy (static VBO + additive bloom)
---

# WebGL 3D Spiral Nebula Particles (shader-particles)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-Three.js native WebGL 3D GPU stardust spiral nebula (`gl.POINTS` 3D Spiral Nebula). At initialization, deterministically generate 1,500 three-arm 3D coordinates `(x, y, z, phase)` and upload them once to a static GPU VBO; each frame, perform pointer-driven 3D rotation and perspective projection in the vertex shader, then discard corners in the fragment shader for soft radial discs with additive blending to build a glowing galactic core.

Implementation:
1. Pure function `nebulaPositions(count = 1500, seed = 1337)`:
   - Returns `Float32Array(count * 4)` where each particle stores 4 floats `(x, y, z, phase)`.
   - Uses deterministic Xorshift32 PRNG (identical output for identical seed) distributed evenly across 3 spiral arms (`arms = 3`):
     `t = pow(rnd(), 0.72)`; `r = 0.14 + t * 1.45`; `angle = (arm / 3) * 2π + r * 2.35 + (rnd() - 0.5) * 0.65`;
     `spread = 0.12 + t * 0.28`; `x = cos(angle)*r + jitter`; `z = sin(angle)*r + jitter`;
     `y = (rnd() - 0.5) * (0.45 * (1 - t * 0.55))`; `phase = rnd()`.
2. WebGL pipeline & engineering constraints:
   - Upload once into a `gl.STATIC_DRAW` VBO; enable `gl.enable(gl.BLEND)` with `gl.blendFunc(gl.ONE, gl.ONE)` additive blending.
   - Cap DPR at `1.5` and total pixels `<= 1,200,000`; attach `ResizeObserver`, `IntersectionObserver` (pause offscreen), and `visibilitychange` (pause in background); in `destroy()`, delete buffers/programs and call `WEBGL_lose_context.loseContext()`.
3. Vertex & fragment shaders:
   - Vertex shader: rotate `a_pos.xyz` around XZ by `t*0.22 + (u_mouse.x - 0.5)*1.4` and around YZ by `0.42 + (u_mouse.y - 0.5)*0.9`, adding a subtle vertical wave `sin(t*2.0 + phase*2π) * 0.05`.
   - Perspective projection: `z = p.z + 3.2`; `asp = u_res.x / max(u_res.y, 1.0)`; `proj = vec2(p.x / asp, p.y) * (1.75 / max(z, 0.2))`;
     `gl_PointSize = clamp((13.0 * u_dpr) / max(z, 0.4), 1.4, 9.0)`; `v_depth = clamp(1.0 - (z - 1.5) / 3.4, 0.15, 1.0)`.
   - Fragment shader: `c = gl_PointCoord - 0.5`; `r = dot(c, c)`; `if (r > 0.25) discard`;
     `a = smoothstep(0.25, 0.0, r) * v_depth`; mix blue/purple/cyan-green star colors by `v_phase` and output `vec4(col * a, a * 0.92)`.
4. Fallbacks:
   - Under `prefers-reduced-motion: reduce`, render a single static nebula frame at `t = 4s` with no `rAF`.
   - When WebGL is unsupported or on `webglcontextlost`, hide the canvas and display a CSS radial-gradient fallback.

Hard Constraints:
- All particles must be uploaded once with `STATIC_DRAW` and drawn in a single `gl.drawArrays(gl.POINTS, 0, count)` call; never update vertex buffers in a JS loop each frame.
- Must discard corners and apply radial soft falloff in the fragment shader; rendering hard-edged square points is forbidden.
- Strictly forbid Three.js; must include DPR capping, offscreen/background dual pausing, and context cleanup.

Acceptance Criteria:
- 1,500 stardust particles form a distinct three-arm 3D spiral galaxy—larger and brighter up close, finer and softer at distance—with natural core bloom from additive blending.
- Moving the pointer tilts and steers the entire galaxy smoothly with `0.08` damping, maintaining undistorted proportions in both wide and narrow containers.
- `rAF` drops to zero when scrolled offscreen, backgrounded, or under reduced motion; zero WebGL context leaks after unmount.

## Do NOT Do

- Do NOT use 1,500 DOM nodes or recompute and re-upload particle coordinates in JS every frame — the CPU will max out and drop frames immediately.
- Do NOT forget to discard `dot(c, c) > 0.25` in the fragment shader — a screen full of glowing squares looks cheap.
- Do NOT enable depth writes alongside translucent blending on `gl.POINTS` — particles will occlude each other with ugly dark square boxes; use additive blending `ONE, ONE` instead.
