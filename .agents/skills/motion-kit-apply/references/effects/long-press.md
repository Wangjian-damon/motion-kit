---
id: long-press
name: Long Press with Click Guard
layer: mobile
nature: Feedback
platform: touch
source: iOS / Android long-press recognizer (480ms timer + post-trigger click suppression)
---

# Long Press with Click Guard (long-press)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-dependency mobile Long Press interaction in native JS using one timer and one "already triggered" flag. The real challenge is not timing, but intercepting the trailing `click` event dispatched by the browser on release according to DOM event propagation order.

Implementation:
1. Timing & feedback:
   - Start a timer on pointer down and fire `onLong` once after `480ms`.
   - Cancel the timer immediately if `pointerup`, `pointercancel`, or `pointerleave` occurs early.
   - On trigger, add `.is-longpress` to the element (CSS uses `transform: scale(0.97)` with NO `transition`—it is a state switch, not an animation) and attempt `navigator.vibrate(12)`, silently skipping if unsupported (iOS Safari lacks `vibrate` and must never throw).
   - Activate only on touch/coarse-pointer devices: `matchMedia('(hover: none), (pointer: coarse)')`. Do not attach on mouse devices, which already have context menus.
2. Click guard architecture:
   - Attach a capture-phase `click` listener on `document` at mount time (arm on trigger, block the first `click`, or disarm automatically after `350ms`) using `stopImmediatePropagation()` + `preventDefault()`.
   - Share a single `document` capture `click` listener across all instances via reference counting, removing it only when the last instance unmounts.

Hard Constraints:
- When long press triggers, lifting the finger from that same touch still dispatches a `click` event; it MUST be blocked so "long press to enter multi-select" does not also open the detail page. Never attach the blocker directly to the element—target-phase listeners run in registration order, and business `@click` handlers are usually registered first.
- Register the capture-phase listener on `document` at mount time rather than waiting until trigger time—capture already runs before target, and early registration avoids timing-dependent behavior when tests dispatch `click` synchronously.
- Maintain only one shared `document` click listener with reference counting across dozens of rows, never one per row.
- Block the trailing click using both `stopImmediatePropagation()` and `preventDefault()`.

Acceptance Criteria:
- Press `700ms` and release: `onLong` fires exactly once; `click` does not fire.
- Press `200ms` and release: only `click` fires; `onLong` does not fire.
- Press `300ms` and slide finger off the element: neither fires.
- If no `click` arrives within `350ms` after trigger (finger moved away), the guard disarms automatically and a subsequent unrelated legitimate click works normally.
- Pressing 1,000 times leaks zero listeners (returns a `teardown` function that removes all listeners).

## Do NOT Do

- Do NOT call `getBoundingClientRect()` inside `setTimeout` — long press requires no geometry.
- Do NOT call `preventDefault()` inside `pointerdown` — that disables text selection and link previews.
- Do NOT attach the click blocker directly to the element — listener registration order cannot be guaranteed (use a document-level capture listener as specified in Hard Constraints).
- Do NOT wait until long press triggers to add the listener to `document` — making listener presence depend on timing breaks deterministic testing when `click` is dispatched synchronously.
- Do NOT expose `delay` as a CSS variable or configurable option without keeping any paired feedback timing in sync — the two values belong together.
