---
id: depth
name: True Z-Axis Depth Card
layer: 3d
nature: Material
platform: web
source: Apple TV parallax posters (real CSS preserve-3d perspective layers)
---

# True Z-Axis Depth Card (depth)

## Framework-Agnostic Implementation Spec

Implement a true Z-axis multi-layer parallax depth card (True Z-Axis Depth Card), zero 3D engine dependencies.

Core Principle: Set perspective on the outer scene, transform-style: preserve-3d on the card body, and distinct translateZ(16px~46px) depths on child layers; JS only writes two damped (0.12/frame) angles --rx / --ry to the container via rAF, and the browser's 3D projection computes multi-layer parallax automatically.

Implementation:
1. Structure and CSS:
   - .depth-scene: perspective: 900px;
   - .depth-card: transform-style: preserve-3d; transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
     (Note: NEVER set overflow: hidden on .depth-card, or it will flatten preserve-3d!)
   - Inner layers .depth-layer: transform: translateZ(var(--z, 0px)); (e.g., base 0px, headline 28px, badge 44px).
2. Pointer tracking and settle-to-stop rAF (max = 14deg, damp = 0.12):
   - Capability gate: skip completely under prefers-reduced-motion: reduce or coarse-pointer devices.
   - pointermove: normalize nx, ny to [-1, 1], set target ty = nx * max, tx = -ny * max, start rAF.
   - pointerleave: set target tx = 0, ty = 0, start rAF.
   - loop: cx += (tx - cx) * 0.12; cy += (ty - cy) * 0.12; write --rx = cx deg, --ry = cy deg; continue next frame only while |tx - cx| > 0.01 || |ty - cy| > 0.01, otherwise stop.

Hard Constraints:
- Never add overflow: hidden to the transform-style: preserve-3d container (silently flattens all Z-axis layers).
- Never manually compute per-layer translateX/Y offsets in JS; write only --rx / --ry on the container.
- rAF must stop completely after the pointer leaves and returns to center.
- Under prefers-reduced-motion: reduce, set transform: none on all layers to flatten back to a plane.

Acceptance Criteria:
- Moving the mouse around the card produces genuine 3D floating parallax between the title, badge, and baseplate; changing a single layer's --z adjusts its floating height.
- Moving the mouse away smoothly centers the card and stops rAF.
- Under reduced motion or on touchscreens, the card stays flat and still with no residual tilt.

## Do NOT Do

- Do NOT add `overflow: hidden` or `filter` to a `preserve-3d` container — both break the 3D rendering context and flatten all depth layers.
- Do NOT set `perspective` below `300px` — perspective distortion becomes severely exaggerated.
- Do NOT write 5 separate JS parallax offset formulas for 5 child elements — let true Z-axis perspective handle it cleanly.
