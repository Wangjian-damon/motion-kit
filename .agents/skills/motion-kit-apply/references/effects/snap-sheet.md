---
id: snap-sheet
name: Multi-Snap Bottom Sheet
layer: mobile
nature: Weight
platform: touch
source: Apple Maps / Vaul snapPoints (velocity-projected detent selection)
---

# Multi-Snap Bottom Sheet (snap-sheet)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement a multi-snap-point bottom sheet using native Pointer Events and CSS transitions with zero dependencies. Snap points are fixed offset targets; on release, project `currentOffset + velocity * 160ms` into a landing point and pick the nearest snap target—one nearest-neighbor formula handles both slow drags and quick flicks uniformly.

Implementation:
1. Structure:
   `<div class="backdrop"></div>`
   `<div class="sheet" style="max-height: 82dvh"><div class="grabber" data-handle></div>...content...</div>`
   Express snap points as ascending fractions of the sheet's own visible height, e.g., `[0.35, 0.62, 1]`. Offset = `height * (1 - ratio)` (`0` = fully open, `height` = fully closed).
2. Single-pointer drag (`e.button === 0` primary button only): call `setPointerCapture` on `pointerdown` so moves keep firing even when the finger leaves the element.
3. While dragging: set `transform = translate3d(0, clamp(currentSnapOffset + dy, 0, height), 0)` with `transition: none` on the sheet.
4. On release:
   - If `pointercancel`, skip all snap logic and slide back to the current snap point (OS gesture takeover is not a user release).
   - If `velocity > 0.55` px/ms and current offset is already at the lowest snap point (`1px` tolerance), close the sheet.
   - Otherwise compute `projected = clamp(offset + velocity * 160, 0, height)` (160ms projection window), find the nearest candidate in `[...snapOffsets, height]`; if the nearest is the final `height` entry, close; otherwise snap to that offset.
   - Restore `transition: ''` before writing the new `transform` so the transition picks up smoothly from the live dragged position.

Hard Constraints:
- Snap offsets must be computed on demand (`height * (1 - ratio)`), never cached at init—`offsetHeight` is `0` while `display: none`, which would lock the sheet permanently at fully open.
- Move strictly via `transform`; never animate `top`, `bottom`, or `height`.
- Projection result must be clamped to `0..height`; without clamping, an aggressive upward flick produces a negative target.
- When multiple snap points exist, do not fade the backdrop continuously during drag—snap points are resting states and fading makes the lowest snap look half-dismissed; transition the backdrop to `0` only on actual close.
- Closing means sliding to `translateY(100%)` and notifying the caller to hide the node; the component must never remove the DOM node itself.
- Caller-supplied initial snap index must reference the sorted snap array; sort the array internally.

Acceptance Criteria:
- Dragging slowly up by 27% height from the lowest snap (reaching mid snap) settles at 62%, offset = `height * 0.38`.
- Dragging slowly up another 38% height settles at `0` (fully open).
- Dragging slowly down 20% height from fully open returns to 62% (does not close).
- Flicking downward at the lowest snap (`~0.5px/ms` over only `70px`) closes the sheet.
- Dragging slowly down 25% height from 62% settles at the lowest snap without closing.
- Dispatching `pointercancel` mid-drag slides back to the pre-drag snap without closing.
- Reopening after close lands on the caller's specified initial snap with zero flash of the fully-open state.

## Do NOT Do

- Do NOT switch snap points using `height` or `max-height` — it forces per-frame layout reflow and interrupts inner scrolling.
- Do NOT write separate `if` branches for "dragged far enough" vs "flicked fast enough" — unify them into a single projected landing offset.
- Do NOT rely solely on projection to close from the lowest snap — a full height span separates the lowest snap from closed, so add a dedicated downward-flick check at the lowest snap.
- Do NOT leave `will-change: transform` permanently on the sheet — add it on drag start and remove it on drag end.
