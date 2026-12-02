---
id: rubber-band
name: iOS Rubber-Band Overscroll
layer: motion
nature: Weight
platform: both
source: iOS UIScrollView / Vaul (hyperbolic rubber-band constant c = 0.55)
---

# iOS Rubber-Band Overscroll (rubber-band)

## Framework-Agnostic Implementation Spec

Core Principle:
Build zero-library iOS-style Rubber-Band Elastic Overscroll. Tracks 1:1 inside bounds and applies the hyperbolic damping formula `b(x, d, c) = (|x| * c * d) / (d + c * |x|)` outside bounds so resistance increases progressively and displacement never exceeds container dimension `d`; CSS transitions are turned off during drag and re-enabled on release for elastic snap-back.

Implementation:
1. Pure functions (unit-testable):
   - `rubberBand(x, dim, c = 0.55)`: if `dim <= 0` or `!Number.isFinite(x)` or `x === 0`, return `0`; `r = (Math.abs(x) * c * dim) / (dim + c * Math.abs(x))`; return `x < 0 ? -r : r` (odd function preserving sign).
   - `rubberClamp(v, min, max, dim, c = 0.55)`: `hi = Math.max(min, max)`; if `v < min`, return `min - rubberBand(min - v, dim, c)`; if `v > hi`, return `hi + rubberBand(v - hi, dim, c)`; otherwise return `v`.
2. Pointer controller (horizontal drag shown; vertical is symmetric):
   - Container styles: `touch-action: pan-y; user-select: none;` (preserve vertical page scroll).
   - `pointerdown`: measure container width `dim` and draggable range `[min, max]` (default `[Math.min(0, dim - scrollWidth), 0]`), record `start = pos`, and add `.is-dragging` (`transition: none`).
   - `pointermove`: compute `rubberClamp(start + delta, min, max, dim)` and write `--rb` in `px`, consumed via `transform: translate3d(var(--rb, 0px), 0, 0)`.
   - `pointerup` / `pointercancel`: remove `.is-dragging` (restoring `transition: transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1)`), set `raw = start` on `pointercancel` or `raw = start + delta` on `pointerup`, clamp `pos` back to `[min, Math.max(min, max)]`, and write `--rb` to trigger snap-back.

Hard Constraints:
- Damping constant `c` is fixed at `0.55`, and the asymptotic cap must be the container's true dimension `dim` along that axis.
- Must disable `transition` while dragging and restore it immediately on release—never use frame-by-frame `rAF` tweening for snap-back.
- `pointercancel` must revert to the pre-drag position and never commit mid-drag displacement.
- Under `prefers-reduced-motion: reduce`, preserve drag capability, but switch snap-back easing to non-overshooting `ease-out` with compressed duration.

Acceptance Criteria:
- `rubberBand(0, 300) === 0`; `rubberBand(-x, 300) === -rubberBand(x, 300)`.
- Pulling `10px` past the bound yields `~5.4px` displacement (slope approaching `0.55`); pulling `10000px` remains strictly less than container width `dim`.
- In-bounds dragging tracks 1:1 with zero lag; releasing past bounds snaps smoothly back within `380ms`.
- Triggering `pointercancel` restores the pre-drag position.

## Do NOT Do

- Do NOT use linear halving like `x * 0.5` — it has no upper limit, allows dragging content off-screen, and lacks progressive resistance.
- Do NOT use `Math.sqrt(x)` — its derivative at zero is infinite, causing a sudden lurch right as you cross the boundary.
- Do NOT set `touch-action: none` on a horizontally draggable container — it locks normal vertical page scrolling on mobile.
