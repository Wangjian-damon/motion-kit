---
id: edge-back
name: Left-Edge Swipe Back
layer: mobile
nature: Direction
platform: touch
source: iOS UINavigationController interactive pop gesture (20px edge + 1/3 width / velocity)
---

# Left-Edge Swipe Back (edge-back)

## Framework-Agnostic Implementation Spec

Implement an iOS-style left-edge swipe-back gesture using native Pointer Events, zero dependencies.

Core Principle: pointerdown inside the left-edge strip -> determine direction -> decide back navigation from displacement or end velocity. Pure pointer math with zero animation engine.

Implementation:
- Activate only on touch/coarse pointers: matchMedia('(pointer: coarse)'). Never attach on desktop mice (otherwise dragging out from the left window edge to open a sidebar would accidentally navigate back).
- Gesture must start within 20px of the container's left edge (edge = 20); if outside this strip, the entire gesture does not participate—not even direction detection.
- Determine direction only once displacement reaches 8px: horizontal displacement >= vertical displacement -> horizontal swipe, claim gesture; otherwise permanently yield this gesture to page scrolling (the flag is sticky and never recomputed per frame).
- During horizontal swipe, call onProgress(clamp(dx / (containerWidth * 0.33), 0, 1)) every frame. Measure width from the container's getBoundingClientRect().width, never window.innerWidth — on split-screen tablets or desktop panes the gesture area may only be half-screen.
- Release decision (pure function):
    goBack = (dx > 0) && (dx > containerWidth * 0.33 || velocity > 0.5 /* px/ms, positive rightward */)
- Clamp dx to non-negative via Math.max(0, ...): negative values would cause caller calc() expressions to evaluate negative widths.
- Reuse the velocity computed by the shared pointer tracker (px/ms with e.timeStamp as denominator) rather than computing a second one — two velocity values inevitably diverge under frame-rate jitter.
- Return teardown: removes all listeners and resets progress to 0.
- State machine has strictly four fields: armed (started in edge strip) / horizontal (null = undecided, true = horizontal, false = yielded) / dx / w. Do not introduce a fifth state.

Hard Constraints:
- pointercancel must not run the release decision; reset progress directly to 0 (when the browser steals the gesture, the user did not release).
- onProgress is the sole output — the component never touches the DOM; how progress is rendered (page translation / edge progress bar) is decided by the caller using that number.
- When mounted on a scrollable page container, the container must allow vertical scrolling to pass through (never set touch-action: none on the whole container).

Acceptance Criteria:
- Dragging horizontally from 5px inside the left edge to 40% and releasing -> onBack fires exactly once.
- Same drag starting 50px from the left edge -> does not trigger.
- Scrolling vertically 30px then dragging diagonally right -> does not trigger (gesture already yielded to scrolling).
- Dragging to 50%, sliding back left to 0, then releasing -> does not trigger.
- Same drag with a desktop mouse -> does not trigger.
- After 100 mount/unmount cycles, zero dangling listeners remain (teardown removes all).


## Do NOT Do

- Do NOT use `touchstart/touchmove` — you lose unified mouse/pointer behavior and `setPointerCapture`.
- Do NOT call `preventDefault()` every frame in `pointermove` — that breaks passive listener optimizations and drops scroll frames; handle direction by choosing not to claim the gesture instead of blocking it.
- Do NOT hardcode `history.back()` inside the component — navigation is the caller's callback; the component only reports that it is time to go back.
