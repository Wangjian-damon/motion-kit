---
id: shader-ripple
name: WebGL Optical Water Ripples
layer: webgl
nature: Feedback
platform: both
source: Native WebGL optical water refraction (6 concurrent wave slots + dispersion)
---

# WebGL Optical Water Ripples (shader-ripple)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-Three.js native WebGL optical water ripple refraction (Optical Water Ripple Shader). Maintain a fixed 6-slot uniform array `vec3 u_rip[6]` (`x, y, startTime`); in the fragment shader, sum the Gaussian-windowed sine wave packets of each active ripple into a radial UV displacement that refracts the underlying texture, layered with crest highlights and subtle chromatic dispersion.

Implementation:
1. Pure slot-management functions (lifetime `LIFE = 2.2s`):
   - `rippleSlot(starts, now, life = 2.2)`: prefer an empty slot (`< 0`) or expired slot (`now - s >= life`); if all slots are busy, overwrite the oldest slot.
   - `rippleEnvelope(age, life = 2.2)`: return `(1 - age / life)²` when `age` is in `[0, life)`, otherwise `0`.
2. Pointer coordinate conversion (critical: Y-axis flip):
   - On `pointerdown`, compute `x = (e.clientX - rect.left) / rect.width`, `y = 1 - (e.clientY - rect.top) / rect.height`, and write `(x, y, currentTimeSec)` into the selected slot.
3. Fragment shader (`DPR <= 1.5`, offscreen/background dual pausing, context release on unmount):
   - `asp = u_res.x / u_res.y`; iterate the 6 slots, skipping inactive or expired entries.
   - `d = (uv - rp.xy) * vec2(asp, 1.0)`; `dist = length(d)`; `k = dist - age * 0.42`;
   - `fade = 1.0 - age / 2.2`; `env = exp(-k * k * 120.0) * fade * fade`; `w = sin(k * 70.0) * env`;
   - `disp += (d / max(dist, 1e-4)) * w * 0.02`; `hi += env * max(w, 0.0)`;
   - Sample the underlying texture/procedural stripes at `suv = uv + disp`, adding subtle chromatic dispersion and `hi * 0.55` crest specular.

Hard Constraints:
- Must flip the Y coordinate (`1 - clientY_norm`) and aspect-correct the distance vector so hit points align accurately and ripples remain true circles.
- Division at the ripple center must use `max(dist, 1e-4)` to prevent `NaN` black pixels.
- Concurrent slots must have a fixed cap (6 slots); dynamically growing unbounded loops are forbidden.
- Must include `DPR <= 1.5`, offscreen/background pausing, `loseContext()` on unmount, CSS static fallback, and animation stop under `prefers-reduced-motion`.

Acceptance Criteria:
- Clicking anywhere on the canvas spawns a strictly circular ripple expanding outward from the exact click point for `2.2s`, visibly bending the underlying texture at wave crests with a soft sheen.
- Clicking rapidly more than 6 times blends multiple interfering ripples smoothly with no stutter or overflow, recycling the oldest slot seamlessly.
- `rAF` stops when scrolled offscreen or backgrounded; falls back cleanly to CSS static styling when WebGL is unsupported.

## Do NOT Do

- Do NOT forget to flip the Y coordinate — otherwise clicking the upper half makes ripples erupt from the lower half.
- Do NOT omit the `aspect` correction on non-square canvases — ripples will be squashed into ellipses.
- Do NOT write `normalize(d)` or `d / length(d)` at the ripple origin — `0/0` produces a permanent black pixel at the center.
