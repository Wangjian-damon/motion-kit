---
id: shader-terrain
name: WebGL 3D Wireframe Terrain
layer: webgl
nature: Continuity
platform: both
source: Synthwave / cyber 3D wireframe terrain (native WebGL gl.LINES + elevation fog)
---

# WebGL 3D Wireframe Terrain (shader-terrain)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-Three.js native WebGL 3D wireframe cyber terrain (`gl.LINES` 3D Wireframe Terrain). At initialization, generate a `cols × rows` grid of horizontal and vertical line segments and upload them once to a static GPU VBO; each frame, compute 3D wave elevation with a central canyon envelope and perspective projection in the vertex shader, while the fragment shader colors by elevation and fades into distance fog.

Implementation:
1. Pure function `terrainGrid(cols = 28, rows = 28)`:
   - Clamp `cols` / `rows` to integers in `[2, 80]`.
   - Generate endpoint pairs `vec2(u, v)` (`u, v ∈ [0, 1]`) for all adjacent horizontal and vertical grid edges, totaling `segs = rows*(cols-1) + cols*(rows-1)` segments, and return `{ vertices: Float32Array(segs * 4), count: segs * 2 }`.
2. Native WebGL pipeline & engineering constraints:
   - Upload `vertices` once via `gl.bufferData(..., gl.STATIC_DRAW)`; enable alpha blending `gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)`; draw once per frame with `gl.drawArrays(gl.LINES, 0, count)`.
   - Cap DPR at `1.5` and total pixels `<= 1,200,000`; attach `ResizeObserver`, `IntersectionObserver` (pause offscreen), and `visibilitychange` (pause in background); in `destroy()`, delete buffers/programs and actively invoke `loseContext()`.
3. Vertex & fragment shaders:
   - Vertex shader: `x = (a_uv.x - 0.5)*4.4`; `z = (a_uv.y - 0.5)*4.4`;
     central canyon envelope `ridge = smoothstep(0.15, 1.5, abs(x))`;
     multi-frequency traveling waves `h = (sin(x*2.1 + t*0.4)*cos(z*1.8 - t)*0.34 + sin(x*1.4 - z*2.3 + t*1.2)*0.18 + cos(length(vec2(x, z*0.7))*2.4 - t*1.3)*0.14) * (0.35 + ridge*0.95)`;
     tilt `p = vec3(x, h - 0.48, z)` by damped pointer XZ/YZ offsets, project with `zz = p.z + 3.45`, `proj = vec2(p.x / asp, p.y) * (1.85 / max(zz, 0.25))`;
     output normalized elevation `v_h` and far depth factor `v_depth = clamp(1.0 - (zz - 1.2) / 4.4, 0.08, 1.0)`.
   - Fragment shader: interpolate across `v_h` from deep blue → violet → neon green, multiplying both color and alpha by `v_depth` for natural distance fog.
4. Fallbacks:
   - Under `prefers-reduced-motion: reduce`, draw a single static mountain frame at `t = 3.5s` without starting `rAF`.
   - When WebGL is unsupported or on `webglcontextlost`, hide the canvas and keep the container's CSS gradient fallback.

Hard Constraints:
- Vertex buffer must be uploaded once with `STATIC_DRAW`; never recompute elevations in a JS loop and re-upload to GPU every frame.
- Must include all three: central canyon envelope, elevation-banded coloring, and far-distance depth fog.
- Strictly forbid Three.js; must implement DPR capping, offscreen/background dual pausing, and context destruction.

Acceptance Criteria:
- 3D wireframe ridges roll continuously toward the camera along the Z axis—towering on the flanks and flat down the central canyon—with neon-green peaks, deep-blue valleys, and distant lines melting smoothly into the dark background.
- Moving the pointer tilts the flight camera smoothly with `0.08` damping, free of stutter or harsh moire aliasing.
- `rAF` stops immediately when scrolled offscreen, backgrounded, or under reduced motion; zero WebGL context leaks on unmount.

## Do NOT Do

- Do NOT project thousands of vertices every frame on the CPU using Canvas 2D or SVG — the main thread will immediately drop frames.
- Do NOT crank grid density up to `120 × 120` — distant lines crush into noisy moire patterns and lose crisp sci-fi clarity.
- Do NOT forget distance fog attenuation via `v_depth` — the horizon will turn into a bright, cluttered smear of overlapping lines.
