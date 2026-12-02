---
id: shader-globe
name: WebGL 3D Holographic Globe
layer: webgl
nature: Direction
platform: both
source: Analytical ray-sphere holographic globe (0KB Three.js, 0 textures)
---

# WebGL 3D Holographic Globe (shader-globe)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-Three.js, zero-texture native WebGL 3D interactive holographic globe (Analytical Ray-Sphere Holographic Globe). In a transparent fullscreen-triangle fragment shader, solve the analytical sphere equation `z = sqrt(R² - r²)` directly to derive surface normals and lat/lon coordinates, layering cosine-compensated graticule gridlines, procedural FBM dot-matrix continents, pulsing data beacons, and atmospheric Fresnel glow, driven by pointer-damped 3D rotation.

Implementation:
1. Pure function `globeCoords(latDeg, lonDeg)`:
   - Convert latitude/longitude (degrees) to unit-sphere coordinates `{ x: cos(lat)*sin(lon), y: sin(lat), z: cos(lat)*cos(lon) }`, clamping latitude to `[-90, 90]` and returning `{ x: 0, y: 0, z: 1 }` for invalid inputs.
2. Native WebGL engineering constraints:
   - Single fullscreen triangle with `alpha: true` and `powerPreference: 'low-power'`; cap DPR at `1.5` and total canvas pixels `<= 1,200,000`.
   - Attach `ResizeObserver`, `IntersectionObserver` (pause loop offscreen), and `visibilitychange` (pause loop in background); in `destroy()`, delete buffers/programs and actively invoke `loseContext()`.
3. GLSL analytical sphere core:
   - Short-edge normalized coordinates: `uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y)`; `r = length(uv)`; sphere radius `R = 0.37`.
   - Outside sphere (`r > R`): render exponentially decaying outer atmospheric halo `halo = exp(-(r - R) * 14.0) * 0.55` and return.
   - Inside sphere: `z = sqrt(max(0.0, R*R - r*r))`; normal `n = normalize(vec3(uv, z))`; rotate around YZ by pitch `-0.22 + (u_mouse.y - 0.5)*1.4`, then around XZ by yaw `u_time*0.28 + (u_mouse.x - 0.5)*3.0` to obtain local sphere point `p`.
   - Spherical mapping: `lat = asin(clamp(p.y, -1.0, 1.0))`; `lon = atan(p.x, p.z)`.
   - Four visual layers:
     a) Graticule grid: compensate longitude line width by `0.035 / max(cos(lat), 0.25)` to prevent polar convergence;
     b) Procedural continents: `FBM(lon*1.45, lat*2.1)` separating ocean, dot-matrix landmasses, and bright coastlines;
     c) Pulsing node beacons: alternate breathing highlights across 4 fixed unit-sphere coordinates using `exp(-distance(p, b) * 18.0)`;
     d) Directional diffuse shading + `pow(1.0 - max(n.z, 0.0), 2.8)` atmospheric rim Fresnel, with `smoothstep(R, R - 0.004, r)` edge anti-aliasing.
4. Fallbacks:
   - Under `prefers-reduced-motion: reduce`, render only a single static globe frame with no `rAF` loop.
   - When WebGL is unsupported or on `webglcontextlost`, hide the canvas and show a matching CSS radial-gradient sphere fallback.

Hard Constraints:
- Strictly forbid Three.js or external Earth image textures.
- Must apply short-edge normalization and polar longitude `cos(lat)` width compensation, with sphere radius `<= 0.38` so the atmospheric halo is never clipped by the canvas bounding box.
- Must implement DPR capping, offscreen/background dual loop pausing, and explicit context cleanup.

Acceptance Criteria:
- The globe renders as a crisp true circle on a transparent canvas with a soft outer atmospheric halo, smooth auto-rotation, and sharp graticule lines at both poles without clumping.
- Moving the pointer smoothly steers the globe with `0.08` damping and eases back to center on exit.
- `rAF` stops automatically when scrolled offscreen, backgrounded, or when reduced motion is enabled; zero context leaks on unmount.

## Do NOT Do

- Do NOT bundle hundreds of KB of Three.js and 4K Earth textures into the initial load just to display a globe.
- Do NOT forget `cos(lat)` compensation on meridians — the poles will inevitably merge into a glaring white blob.
- Do NOT size the sphere radius up to `0.48` — the outer atmospheric halo will hit the four canvas edges and get clipped into a hard square box.
