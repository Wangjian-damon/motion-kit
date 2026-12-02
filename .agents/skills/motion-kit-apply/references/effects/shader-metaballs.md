---
id: shader-metaballs
name: WebGL 3D Liquid Mercury Metaballs
layer: webgl
nature: Continuity
platform: both
source: Inigo Quilez polynomial smooth-min 3D raymarched metaballs (0KB Three.js)
---

# WebGL 3D Liquid Mercury Metaballs (shader-metaballs)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-Three.js native WebGL 3D liquid mercury metaballs (3D Raymarched Metaballs). In a transparent fullscreen-triangle fragment shader, blend 5 orbital 3D spheres and 1 pointer-damped attractor sphere into a continuous liquid surface via polynomial smooth minimum `smin(a, b, k)`, rendering brushed-mercury specular reflections with 42-step raymarching, central-difference normals, and reflection-vector environment shading.

Implementation:
1. Pure function `smoothMin(a, b, k = 0.35)`:
   - Return `Math.min(a, b)` if `k <= 0`; otherwise compute `h = Math.max(k - Math.abs(a - b), 0) / k` and return `Math.min(a, b) - h * h * k * 0.25` (C1-continuous and strictly `<= min(a, b)`).
2. Native WebGL engineering constraints:
   - Single fullscreen triangle with `alpha: true` and `powerPreference: 'low-power'`; `DPR <= 1.5` and total canvas pixels `<= 1,200,000`.
   - Attach `ResizeObserver`, `IntersectionObserver` (pause offscreen), and `visibilitychange` (pause in background); in `destroy()`, delete buffers/programs and actively invoke `loseContext()`.
3. GLSL core:
   - Short-edge normalized coordinates: `uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y)`; camera `ro = vec3(0, 0, 2.45)`, ray `rd = normalize(vec3(uv, -1.7))`.
   - Scene SDF `mapBalls(p, t)`: 5 orbiting 3D spheres (radii `0.23–0.30`) following phase-offset trigonometric trajectories plus a 6th pointer sphere `cm = vec3((u_mouse.x - 0.5)*1.45, (u_mouse.y - 0.5)*1.1, 0.28)`, blended sequentially with `smin(d, ..., 0.36..0.42)`.
   - Raymarch up to 42 steps: hit when `d < 0.002`, exit when `dist > 5.0`; on miss, return a soft centered ambient glow.
   - On hit, compute normal `n` via 6-point central differences with `e = 0.0028`, compute reflection vector `rdir = reflect(-v, n)` mixing purple/blue/neon-green environment colors, and add power-`48` specular highlights plus power-`3.0` Fresnel rim lighting.
4. Pointer damping & fallbacks:
   - Approach target smoothly each frame with `mouse += (target - mouse) * 0.08`, easing back to center when the pointer leaves the container.
   - Under `prefers-reduced-motion: reduce`, render a single static sculpture frame with no `rAF`; on `webglcontextlost` or lack of support, hide the canvas and display a CSS radial-gradient fallback.

Hard Constraints:
- Strictly forbid Three.js or CPU Marching Cubes mesh reconstruction.
- Must use polynomial `smin` for smooth stretching fusion; hard `min` rigid intersections are forbidden.
- Must implement DPR capping, offscreen/background dual loop pausing, and context release in `destroy()`.

Acceptance Criteria:
- Multiple liquid metal spheres weave freely in 3D space, forming natural liquid bridges as they approach and snapping apart cleanly as they separate, with crisp mercury specular highlights.
- Moving the pointer inside attracts and stretches the main cluster with damped inertia, gently settling back to center on exit.
- `rAF` stops automatically when scrolled offscreen, backgrounded, or under reduced motion; zero WebGL context leaks on unmount.

## Do NOT Do

- Do NOT replace `smin` with `min(d1, d2)` — intersecting spheres will only show hard creases with zero liquid-fusion feel.
- Do NOT run Marching Cubes in JS every frame to generate triangles — bundle size balloons and mobile framerates will drop.
- Do NOT make the pointer sphere track the cursor with zero damping — it destroys the fluid inertia and viscous weight.
