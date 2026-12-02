---
id: toast-stack
name: Sonner Stacked Toasts
layer: motion
nature: Continuity
platform: both
source: Sonner by Emil Kowalski (3-layer peek stack + hover expand + swipe dismiss)
---

# Sonner Stacked Toasts (toast-stack)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-animation-library Sonner-style stacked toast notification queue (Stacked Toast Stack). Position all toasts absolutely along the container bottom edge, and use a pure layout function over actual item heights to compute each item's vertical offset `y`, scale, opacity, and top `clip-path`, writing CSS variables for smooth stacking and expansion.

Implementation:
1. Pure layout function `stackLayout(heights, { expanded = false, visible = 3, gap = 14, scaleStep = 0.05 })` (`heights[0]` is newest/frontmost):
   - Collapsed (`expanded = false`): `y = -i * gap`; `scale = Math.max(0, 1 - i * scaleStep)`; `opacity = i < visible ? 1 : 0`; `clip = i === 0 ? 0 : Math.max(0, heights[i] - heights[0])` (prevents taller rear toasts from peeking out at the top).
   - Expanded (`expanded = true`): `y = -(sum of previous i heights + i * gap)`; `scale = 1`; `opacity = i < visible ? 1 : 0`; `clip = 0`.
   - Container hit-area height `stackHeight`: collapsed = `heights[0] + (min(len, visible) - 1) * gap`; expanded = sum of first `visible` heights + gaps.
2. CSS styling:
   - Container: `position: relative; height: var(--ts-h); transition: height 380ms cubic-bezier(0.22,1,0.36,1);`.
   - Each toast: `position: absolute; left: 0; right: 0; bottom: 0; transform-origin: 50% 100%; transform: translate3d(var(--ts-dx, 0px), var(--ts-y, 0px), 0) scale(var(--ts-s, 1)); opacity: var(--ts-o, 1); clip-path: inset(var(--ts-clip, 0px) 0 0 0 round 14px);`.
   - Hover bridge: add `::after { content: ''; position: absolute; left: 0; right: 0; bottom: 100%; height: 14px; }` to prevent collapsing when the cursor crosses gaps between expanded items.
   - Set `opacity: 0` on inner children of rear collapsed items so multi-line text does not bleed together; set `inert` on invisible items (`opacity === 0`).
   - Enter new items via `@starting-style { opacity: 0; transform: translate3d(0, 100%, 0); }`.
3. Interaction & timers:
   - Desktop expands on `pointerenter` / `focusin` and collapses on `pointerleave` / `focusout`; touch expands on tap and collapses on outside tap.
   - Default lifetime `4000ms` per toast; pause timers while expanded or `document.visibilityState === 'hidden'`, preserving remaining milliseconds and resuming afterward.
   - Horizontal swipe-to-dismiss: disable transition while dragging and write `--ts-dx`; on release, evaluate average velocity (`Math.abs(dx) >= 45 || Math.abs(dx) / durationMs > 0.11`, never dismissing on `pointercancel`). On dismiss, push `--ts-dx` beyond full width in the swipe direction, add `.is-leaving`, immediately recompute remaining layout slots to backfill smoothly, and remove the node after `200ms`.

Hard Constraints:
- Container must have `role="region"` and `aria-live="polite"`.
- Exit must add `.is-leaving` first and immediately trigger sibling backfill before removing the DOM node `200ms` later.
- Must include the transparent `::after` hover bridge; otherwise moving the pointer across gaps while expanded causes flicker/collapse.
- Under `prefers-reduced-motion: reduce`, remove enter/exit translation and keep fade only.

Acceptance Criteria:
- Pushing 4 toasts in succession stacks the front 3 with `14px` exposed edges and scales `1` / `0.95` / `0.90`, while the 4th is transparent and `inert`.
- When a rear toast is taller than the front toast, its top edge is cleanly clipped in collapsed state with zero text peeking out.
- Hovering expands the whole stack smoothly and pauses timers; moving across gaps between toasts does not collapse the stack; leaving collapses it and resumes remaining durations.
- A quick horizontal flick (`>45px` or average speed `>0.11px/ms`) flings the toast offscreen in the flick direction while rear items backfill simultaneously; `pointercancel` springs it back into place.

## Do NOT Do

- Do NOT collapse cards by dynamically changing each item's `height` — it forces per-frame reflow and squeezes text into re-wrapping; clip with `clip-path: inset()` instead.
- Do NOT judge horizontal flicks by last-frame instantaneous velocity — a micro-pause right before release zeroes instantaneous velocity and breaks flick dismissal; use average velocity.
- Do NOT keep countdown timers running while `visibilitychange` is hidden — users will miss all their notifications by the time they switch back to the tab.
