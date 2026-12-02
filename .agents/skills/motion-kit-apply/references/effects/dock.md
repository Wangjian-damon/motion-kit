---
id: dock
name: macOS Dock Magnification
layer: motion
nature: Weight
platform: web
source: macOS Dock (quadratic falloff curve + layout-stable offsetLeft math)
---

# macOS Dock Magnification (dock)

## Framework-Agnostic Implementation Spec

Implement macOS Dock-style icon magnification using pure JS + CSS variables, zero dependencies.

Core Principle: Each icon's horizontal distance to the pointer determines its scale through a quadratic falloff function. Recompute distances once per frame and write only CSS variables.

  <nav class="dock">
    <button class="dock__item">…</button> × N
  </nav>

Implementation:
- As the pointer moves across the dock, compute horizontal distance dx from each icon's center to the pointer: magnification s = amp * (1 - |dx|/radius)², with s = 0 when |dx| >= radius. Must use quadratic falloff (not linear): the quadratic derivative is 0 at the radius boundary so icons do not jerk abruptly when the pointer crosses the edge.
- Write only two CSS variables per icon:
    --s (0..amp), composed in CSS as transform: scale(1 + var(--s));
    --y (= s/amp * -lift), applied in the same transform via translate3d(0, var(--y), 0).
  Use transform-origin: bottom so icons grow upward as they scale rather than floating.
- Pointer leaving the entire dock (pointerleave / pointercancel) -> reset all items to zero.
- Batch via rAF: pointermove only stores pointer position and schedules requestAnimationFrame, recomputing at most once per frame; never enqueue another rAF if one is already pending.
- Cache icon centers via offsetLeft + offsetWidth/2 (recomputed on mount and window resize); never use getBoundingClientRect — it includes transform, so measuring an icon while it scales causes its center to drift and jitter mid-magnification.
- Subtract the container's borderLeftWidth (clientLeft) from pointer x, otherwise offsetLeft's padding-box reference and clientX's border-box reference differ by 1–2px.

Hard Constraints:
- Activate only on precision pointers: matchMedia('(hover: hover) and (pointer: fine)'). Touchscreens have no hover proximity; attaching it causes icons to jump on tap.
- Under prefers-reduced-motion, skip attaching completely rather than only disabling transitions — degraded, it is simply a normal toolbar.
- Space icons for peak magnified width (1 + amp), otherwise neighbors overlap.

Acceptance Criteria:
- Sweeping the pointer across the dock smoothly raises and lowers each icon with zero abrupt jumps at boundaries.
- Resting the pointer halfway between two icons magnifies both identically (symmetry).
- Resting the pointer centered on an icon makes it tallest while left/right neighbors decrease monotonically.
- Quickly swiping past and leaving resets all icons to 1.0 with zero residual magnification.
- Rapid pointer movement mid-magnification shows zero jitter (centers come from layout, unpolluted by transform).

## Do NOT Do

- Do NOT use CSS adjacent sibling selectors `:hover + *` — that reaches only one neighbor and creates a broken step gradient.
- Do NOT attach separate `pointermove` listeners to each icon — one container-level listener beats N per-item listeners.
- Do NOT make `radius` adapt to container width without recomputing it inside the same `measure()` pass as icon centers — desynchronized radius and centers skew the magnification curve.
