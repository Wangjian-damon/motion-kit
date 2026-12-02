---
id: shader-torus
name: WebGL 3D Raymarched Chrome Torus
layer: webgl
nature: Material
platform: both
source: Native WebGL 44-step SDF raymarched twisted torus (0KB Three.js)
---

# WebGL 3D Raymarched Chrome Torus (shader-torus)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-Three.js native WebGL 3D raymarched liquid twisted torus sculpture (Raymarching Twisted Chrome Torus). Execute a 44-step 3D twisted-torus SDF raymarch inside a GLSL fragment shader over a single fullscreen triangle, computing normals via central differences and layering dual light sources plus power-`3.2` Fresnel iridescent liquid-metal speculars, rotated in 3D by smoothly damped pointer coordinates.

Implementation:
1. Canvas & engineering constraints:
   - Use native WebGL only to draw a single oversized fullscreen triangle (`[-1,-1]`, `[3,-1]`, `[-1,3]`) with `alpha: true` and `powerPreference: 'low-power'`.
   - Cap DPR at `1.5` and total canvas pixels `<= 1,200,000`; sync size via `ResizeObserver`.
   - Attach `IntersectionObserver` (pause `rAF` offscreen) and `visibilitychange` (pause `rAF` in background); in `destroy()`, call `deleteBuffer`, `deleteProgram`, and `WEBGL_lose_context.loseContext()`.
2. GLSL 3D raymarching core:
   - Aspect-true coordinates: `uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y)`; camera `ro = vec3(0.0, 0.0, 2.35)`, ray `rd = normalize(vec3(uv, -1.65))`.
   - Twisted torus SDF `mapTorus(p, t)`: rotate around Y by `t*0.45 + (u_mouse.x - 0.5)*2.4` and around Z by `0.45 + (u_mouse.y - 0.5)*1.6`; compute ring angle `a = atan(p.z, p.x)`, transform cross-section `q = vec2(length(p.xz) - 0.68, p.y)` by `rot2(a * 1.5 + t * 0.9)`, and return `length(q) - (0.24 + 0.032 * sin(a * 6.0 - t * 1.8))`.
   - Raymarch up to 44 steps: hit when `d < 0.0018`, exit when `dist > 5.0`; on miss, return a transparent pixel with soft centered glow.
   - On hit, compute normal `n` using 6-point central differences with `e = 0.0025`, layering dual primary/secondary diffuse lights, power-`36` specular highlight, and `pow(1.0 - max(dot(n, v), 0.0), 3.2)` blue/purple/neon-green iridescent Fresnel reflection.
3. Pointer damping & fallbacks:
   - `pointermove` updates target UV and each frame interpolates `mouse += (target - mouse) * 0.08`; `pointerleave` eases back to center `(0.5, 0.5)`.
   - Under `prefers-reduced-motion: reduce`, render a single static sculpture frame at `t = 12s` and stop `rAF`.
   - Container ships a color-matched CSS radial gradient; fade in the canvas after the first WebGL frame completes, and hide the canvas to keep the CSS gradient when unsupported or on `webglcontextlost`.

Hard Constraints:
- Strictly forbid Three.js or loading external 3D model files.
- Must implement all of: DPR cap `1.5`, total pixels `<= 1.2M`, offscreen/background dual pausing, `webglcontextlost` fallback, and context release in `destroy()`.
- Must normalize coordinates by `min(u_res.x, u_res.y)` so the torus never distorts in any container aspect ratio.

Acceptance Criteria:
- The twisted liquid torus rotates at 60fps on a dark transparent canvas with crisp anti-aliased silhouettes, flowing metallic iridescence, and specular highlights.
- Moving the cursor smoothly steers the torus in 3D and slowly returns it to center on exit; `rAF` drops to zero immediately when scrolled offscreen or backgrounded.
- Under reduced motion, only a single static 3D sculpture frame renders; zero WebGL context leaks after component unmount.

## Do NOT Do

- Do NOT pull in hundreds of KB of Three.js for a single 3D sculpture — 50 lines of raw GLSL raymarching handles it with zero bundle weight.
- Do NOT push the step cap to 128 steps without a DPR cap — mobile GPUs will immediately drop frames and overheat.
- Do NOT just remove the `<canvas>` from the DOM in `destroy()` without releasing buffers/programs/context — switching pages a few times will hit the browser's WebGL context limit and black out.
