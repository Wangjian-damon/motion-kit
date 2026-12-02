---
id: tunnel
name: Infinite 3D Depth Tunnel
layer: 3d
nature: Direction
platform: both
source: Pure CSS negative-delay Z-axis tunnel (zero JS animation loop)
---

# Infinite 3D Depth Tunnel (tunnel)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-WebGL / zero-JS-loop pure CSS negative-delay phase-staggered Infinite 3D Tunnel. N rings share a single `3.6s` keyframe flying from `translateZ(-900px)` to `translateZ(180px)`, using negative `animation-delay: calc(var(--i) * -0.36s)` so the entire tunnel is evenly populated from frame 0.

Implementation:
1. Structure: `.tunnel-stage` (`perspective: 420px; overflow: hidden; display: grid; place-items: center`) > `.tunnel` (`transform-style: preserve-3d`) > 10 `.tunnel-ring` elements (`--i: 0..9`).
2. CSS keyframes:
   ```css
   @keyframes tunnel-fly {
     0%   { transform: translateZ(-900px) scale(0.75); opacity: 0; }
     18%  { opacity: 0.75; }
     85%  { opacity: 0.85; }
     100% { transform: translateZ(180px) scale(1.1); opacity: 0; }
   }
   .tunnel-ring {
     position: absolute; width: 140px; height: 140px; border-radius: 24px;
     border: 1.5px solid rgba(184,255,61,0.55);
     animation: tunnel-fly 3.6s linear infinite;
     animation-delay: calc(var(--i, 0) * -0.36s);
   }
   ```
3. Fallback: `@media (prefers-reduced-motion: reduce) { .tunnel-ring { animation: none; transform: none; opacity: 0.2; } }`.

Hard Constraints:
- Must use negative `animation-delay` (`-period / ringCount`) so the tunnel is fully populated on frame 0 with no cold-start gap.
- Both `0%` and `100%` endpoints must fade to `opacity: 0` so rings do not flash brightly as they pass the camera.
- Never update ring positions in a JS `rAF` loop.
- Under `prefers-reduced-motion: reduce`, stop animation and collapse flat.

Acceptance Criteria:
- On frame 1 after page load, all 10 rings are evenly spaced down the tunnel and flow continuously forward without seams or bright flashes.
- Zero JS frame loop; runs purely on the compositor thread.
- Completely static when reduced motion is enabled.

## Do NOT Do

- Do NOT use positive `animation-delay` values — the tunnel will look empty for the first several seconds.
- Do NOT give each ring a different `animation-duration` — spacing will drift and rings will collide after a few seconds.
- Do NOT leave `opacity: 1` on the `100%` keyframe — rings hitting the camera plane will cause a harsh flash.
