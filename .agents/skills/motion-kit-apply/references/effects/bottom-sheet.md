---
id: bottom-sheet
name: Draggable Bottom Sheet
layer: mobile
nature: Continuity
platform: touch
source: iOS UISheetPresentationController / Vaul (28% threshold + flick velocity projection)
---

# Draggable Bottom Sheet (bottom-sheet)

## Framework-Agnostic Implementation Spec

Implement an iOS-style draggable bottom sheet with a fixed three-part DOM structure.

Core Principle: One displacement transition plus one pure-function decision rule (distance or end velocity — meeting either dismisses). No physics engine; the decision uses only two numbers: dy and px/ms.

  <div class="sheet-backdrop"></div>
  <div class="sheet">
    <div class="sheet-grabber"></div>   <!-- the only drag handle -->
    ...content...
  </div>

Implementation:
- Entrance: from translateY(100%) to 0, 380ms, cubic-bezier(0.22, 1, 0.36, 1). Use @starting-style so entrance requires no JS class toggle:
    .sheet { transform: translate3d(0, 0, 0); transition: transform 380ms var(--ease-out); }
    @starting-style { .sheet { transform: translate3d(0, 100%, 0); } }
- Dragging happens only on the grabber, which sets touch-action: none; the sheet content area keeps default touch behavior so it scrolls normally. The grabber is visually 40×4px, with a hit target of at least 96×32px (expanded via ::before without enlarging the visible bar).
- While dragging: sheet tracks pointer via translate3d(0, y, 0) (y clamped to 0..height), backdrop opacity = clamp(1 - y / (height * 1.5), 0, 1). Using divisor 1.5 leaves 1/3 backdrop opacity at 100% drag; otherwise half the sheet remains on-screen while the backdrop is already fully transparent (looking as if the backdrop ran away first).
- Release decision (pure function for easy unit testing):
    dismiss = (dy > 0) && (dy > height * 0.28 || velocity > 0.55 /* px/ms */)
  Dragging upward (dy <= 0) never triggers dismissal.
- Closing animation: first clear inline transition to restore CSS transition, wait one frame (requestAnimationFrame), then add .is-closing. Clearing transform and adding the class in the same frame lets the browser coalesce them, causing the sheet to vanish instead of sliding down. Detect close completion via transitionend + 560ms fallback (transitionend does not fire when interrupted).
- Compute velocity using PointerEvent.timeStamp (never performance.now()), in px/ms.

Hard Constraints:
- Apply inline transform during drag, and clear inline styles on release so CSS transitions take over — never mix both states.
- Under prefers-reduced-motion: compress duration to 120ms, and change @starting-style to { transform: none; opacity: 0 } (entrance becomes pure fade-in; translation is not "reduced" motion).
- pointercancel must NOT run the release decision — when the browser reclaims the gesture, the user did not release, so it must unconditionally take the snap-back branch; otherwise the sheet closes by itself without user intent.
- Fire onClose after the closing transition ends and let the caller hide/unmount the node; the component itself must never call remove().

Acceptance Criteria:
- Drag to 30% height and release -> dismisses; drag to 15% and release slowly -> snaps back to 0.
- Drag to 15% and flick quickly (end velocity > 0.55px/ms) -> dismisses.
- Drag to 60% and trigger pointercancel -> snaps back, does not dismiss.
- Dragging outside the grabber -> sheet does not move, content scrolls normally.
- Reduced motion -> fades in and out, zero translation.

## Do NOT Do

- Do NOT set `touch-action: none` on the entire sheet — inner content will become unscrollable.
- Do NOT use `bottom` / `top` for pointer-tracking translation — those are layout properties causing per-frame reflow; use `transform` only.
- Do NOT give the backdrop and the sheet different easing curves — releasing mid-drag will cause them to return out of sync, exposing a visible seam.
- Do NOT leave `will-change: transform` permanently on the sheet — add it on drag start and remove it on drag end to avoid an extra persistent compositor layer.
