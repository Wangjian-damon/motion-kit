---
id: swipe
name: Swipe-to-Reveal List Action
layer: mobile
nature: Direction
platform: touch
source: iOS Mail / WeChat swipe actions (40% threshold + pan-y scroll preservation)
---

# Swipe-to-Reveal List Action (swipe)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement an iOS-style swipe-to-reveal row action using Pointer Events + `touch-action` with zero dependencies. Write horizontal pointer displacement into `translate3d` and snap on release to open or closed by threshold—no physics engine, just clamped displacement plus one CSS transition.

Implementation:
1. Three-layer structure:
   ```html
   <div class="swipe">                      <!-- overflow: hidden clip container -->
     <div class="swipe__action">Delete</div> <!-- stationary backdrop, position: absolute; right: 0 -->
     <div class="swipe__body">…</div>       <!-- the only translated row content -->
   </div>
   ```
2. Attach horizontal pointer drag (`axis: x`) exclusively to `body` with `touch-action: pan-y` on `body`—vertical scrolling stays completely native (with native inertia and bounce), and only horizontal gestures reach JS. Do not set `touch-action` on the outer container and do not call `preventDefault`.
3. Add `.dragging` during drag with `transition: none` on `body` for zero-latency tracking; remove `.dragging` on release to restore the `240ms` settling transition.
4. Offset = `clamp(base + dx, -actionWidth, 0)`. Capture `base` on drag start (`-actionWidth` if already open, else `0`). Read `actionWidth` from `offsetWidth` rather than hardcoding.
5. Release rule: open if `x < -actionWidth * 0.4` (past 40%) or `velocity < -0.4` px/ms (fast leftward flick; negative sign encodes direction); otherwise close.
6. Reuse the exact same velocity computed by the drag tracker (`px/ms` using `e.timeStamp` as denominator). Clicking the action button invokes the `onDismiss` callback directly.

Hard Constraints:
- Use `translate3d(x, 0, 0)` on `body` only; the action layer stays stationary.
- Dragging right when already open must drag smoothly back to closed; a fast rightward flick must never trigger open (directional velocity check).
- No leftward rubber-banding: clamp lower bound strictly at `-actionWidth` with zero overscroll.
- Teardown removes listeners and resets position. Known limitation (document in comments): single-row gesture core does not auto-close sibling rows or auto-collapse on list scroll—that belongs to the list wrapper.

Acceptance Criteria:
- Slow drag past 50% and release → locks open; slow drag to 30% and release → snaps closed.
- Brisk leftward flick (under 40% distance) → opens.
- Dragging right back to `0` from open → closes; fast rightward flick → stays closed (never misfires open).
- Scrolling the list vertically from inside a row moves the page smoothly without moving the row or dropping frames.
- Pressing and dragging while already open starts from `-width` with zero jump.

## Do NOT Do

- Do NOT emulate this with `overflow-x: scroll` + scroll-snap — snap points cannot match the dual "40% or flick velocity" rule and give you no release velocity.
- Do NOT bind deletion directly to the swipe gesture (deleting on threshold pass) — reveal first, tap to confirm is a safety contract; swipe-to-delete without undo is destructive and even iOS avoids making it irreversible.
- Do NOT animate both `body` and `action` — only `body` moves with `transform`; `action` is a stationary backdrop and moving it gives the trick away.
