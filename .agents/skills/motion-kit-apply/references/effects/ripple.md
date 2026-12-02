---
id: ripple
name: Origin-Aware Click Ripple
layer: motion
nature: Feedback
platform: both
source: Material Design Ripple (exact pointer origin + auto-cleanup)
---

# Origin-Aware Click Ripple (ripple)

## Framework-Agnostic Implementation Spec

Core Principle:
Build an Origin-Aware Click Ripple using native Pointer Events + CSS keyframes with zero dependencies. Inserts an absolutely positioned circle at the tap/click coordinates, scales and fades it out via CSS `@keyframes`, and removes the node upon completion; JS only spawns and cleans up the element.

Implementation:
1. CSS:
   - `.ripple-host { position: relative; overflow: hidden; }`
   - `.ripple { position: absolute; border-radius: 50%; pointer-events: none; transform: scale(0); opacity: 0.28; animation: ripple 620ms cubic-bezier(0.22, 1, 0.36, 1) forwards; }`
   - `@keyframes ripple { to { transform: scale(1); opacity: 0; } }`
2. JS (`pointerdown` listener, zero idle overhead):
   - `diameter = Math.max(hostWidth, hostHeight) * 2` so clicks from any corner reach the opposite corner.
   - Position (`left`/`top`) = click point relative to host minus `radius`.
   - When coordinates are absent (keyboard `Enter` activation where `clientX` is `undefined`), fall back to host center. Check explicitly for `undefined` rather than `e.clientX || center`—when an element touches the left viewport edge, `clientX === 0` is valid and falling back to center is wrong.
   - Default color is `currentColor` (inherits text color for automatic light/dark adaptation), overridable via `opts.color`.
   - Insert `span.ripple`, remove on `animationend` (`{ once: true }`), plus a fallback `setTimeout` at `duration + 400` in case the animation is interrupted and `animationend` never fires.
   - `teardown()`: detach listener and clear all remaining `.ripple` nodes.

Hard Constraints:
- Host must have `position: relative` and `overflow: hidden` (the ripple intentionally extends beyond host bounds).
- Trigger on `pointerdown`, not `click`—ripples are press feedback that must start on the same frame without `300ms` double-tap delay.
- Rapid consecutive clicks must layer multiple concurrent ripples without deduplication.
- Under `prefers-reduced-motion: reduce`, compress duration (handled by global motion tokens) while preserving the feedback itself—it confirms the tap landed rather than being purely decorative.

Acceptance Criteria:
- Clicking any corner expands a circle from that click point across the entire element, fades out, and removes the node (`el.querySelectorAll('.ripple').length === 0` after 1 second).
- Activating via keyboard `Tab` + `Enter` expands a ripple from the center with no errors.
- Clicking rapidly 5 times spawns 5 simultaneous ripples that fade out independently.
- White text on a dark button yields a white ripple; dark text on a light button automatically yields a dark ripple.
- Rounded hosts clip the ripple cleanly inside their border radius (`overflow: hidden` takes effect).

## Do NOT Do

- Do NOT wait until `pointerup` to start the ripple — Material's two-stage hold-and-release ripple requires a state machine, whereas a lightweight ripple should play directly from `pointerdown`.
- Do NOT use `box-shadow` or pseudo-elements for ripple expansion — pseudo-elements only provide two slots and cannot be positioned at arbitrary click points.
- Do NOT combine ripple and press-scale deformation on the same element — they are two distinct feedback languages (list rows use ripple, buttons use scale); pick one per node.
