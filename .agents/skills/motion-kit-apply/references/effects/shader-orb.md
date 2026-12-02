---
id: shader-orb
name: WebGL AI Energy Orb
layer: webgl
nature: Material
platform: both
source: Apple Siri / AI voice orb (SDF + cubic Fresnel + smoothed energy states)
---

# WebGL AI Energy Orb (shader-orb)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-Three.js native WebGL AI liquid energy orb (Fresnel Noise Energy Orb). On a transparent canvas, combine a short-edge-normalized 2D circle SDF with Simplex Noise boundary displacement, cubic Fresnel edge brightening, and exponential outer glow, unifying `idle` / `listening` / `thinking` breathing states via exponentially smoothed `u_energy`.

Implementation:
1. Pure function `orbEnergy(state)`: maps `{ idle: 0.25, listening: 0.6, thinking: 1.0 }`; if passed a finite number in `0..1`, clamp and return it directly (for live audio-level binding).
2. Native WebGL transparent canvas (`alpha: true`, `premultipliedAlpha: true`, `DPR <= 1.5`, offscreen/background dual pausing, context release on unmount).
3. Fragment shader core:
   - True-circle normalized coordinates: `uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y)`; `r = length(uv)`.
   - Dynamic radius: `speed = 0.25 + u_energy * 1.1`; `n = snoise(normalize(uv) * 1.3 + vec2(t * speed, -t * speed * 0.7))`;
     `radius = 0.29 + n * 0.03 * (0.55 + u_energy)`; `d = r - radius`.
   - Three-layer composition:
     `body = smoothstep(0.006, -0.006, d)` (anti-aliased solid core);
     `fres = pow(clamp(r / radius, 0.0, 1.0), 3.0)` (edge brightening);
     `rim = exp(-abs(d) * 46.0) * (0.55 + u_energy * 0.9)` (high-energy bright ring);
     `glow = exp(-max(d, 0.0) * 8.5) * (0.22 + u_energy * 0.38) * (1.0 - body)` (soft outer halo);
     add a top-left specular highlight and set final `alpha = clamp(body + glow + rim, 0.0, 1.0)`.
4. State smoothing & fallbacks:
   - `setState(next)` updates `target` energy, and each frame interpolates `cur += (target - cur) * 0.06` (never hard-jumping).
   - Container `::before` provides a color-matched CSS static orb fallback, hidden once WebGL draws its first frame and restored automatically on `webglcontextlost`.
   - Under `prefers-reduced-motion: reduce`, draw only a single static frame and redraw once on state changes.

Hard Constraints:
- Must normalize coordinates by `min(u_res.x, u_res.y)` with base radius `<= 0.31` so the outer glow is never clipped by the canvas edges.
- Must smoothly interpolate `u_energy`; sudden noise jumps on state transitions are forbidden.
- Must support transparent background compositing and CSS static fallback; Three.js is strictly forbidden.

Acceptance Criteria:
- The orb remains a strict true circle in containers of any aspect ratio, with its outer glow fading out naturally without hard edges.
- Switching from `idle` to `thinking` smoothly accelerates turbulence and intensifies the rim ring within `~0.8s` with zero frame jumps.
- `rAF` stops automatically when scrolled offscreen, backgrounded, or under reduced motion; WebGL context is properly released on unmount.

## Do NOT Do

- Do NOT set the sphere radius above `0.45` — the outer glow will be hard-clipped into an ugly box by the four canvas edges.
- Do NOT compute the circle directly from `gl_FragCoord.xy / u_res` — the orb will stretch into an oval in non-square containers.
- Do NOT prepare three separate MP4/GIF clips for the three states — file sizes are huge, resolution suffers, and state transitions will cut abruptly.
