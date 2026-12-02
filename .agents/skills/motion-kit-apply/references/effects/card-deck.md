---
id: card-deck
name: 3D Draggable Card Stack
layer: 3d
nature: Weight
platform: both
source: Tinder / physical deck physics (Z-depth stack + coupled 3D fling + pointercancel guard)
---

# 3D Draggable Card Stack (card-deck)

## Framework-Agnostic Implementation Spec

Implement a zero-dependency 3D physics-fling stacked card deck (3D Draggable Card Stack).

Core Principle: Use a pure function to compute each card's Z depth, bottom peek offset, scale, and zIndex by stack slot into CSS variables; the top card supports 1:1 pointer-captured 3D yaw dragging, flings out past 82px on release to cycle to the bottom of the deck, and unconditionally snaps back safely on any pointercancel.

Implementation:
1. Pure function deckPose(index, total):
   - Top card index === 0: { z: 0, y: 0, scale: 1, opacity: 1, zIndex: total };
   - Layer i: { z: -i * 28, y: i * 10, scale: Math.max(0.76, 1 - i * 0.06), opacity: Math.max(0.25, 1 - i * 0.22), zIndex: Math.max(1, total - i) }.
2. CSS 3D structure and compositor-layer motion:
   - Stage container: position: relative; perspective: 820px; transform-style: preserve-3d; touch-action: pan-y; user-select: none;
   - Each card: position: absolute; inset: 0; transform: translate3d(var(--dk-dx), calc(var(--dk-y) + var(--dk-dy)), var(--dk-z)) rotateY(var(--dk-ry)) rotateZ(var(--dk-rz)) scale(var(--dk-s)); opacity: var(--dk-o);
   - Default transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease; dragging state .is-dragging must set transition: none.
3. Dragging, flinging, and accessibility:
   - Start only when pointerdown lands on the top card; call setPointerCapture(pointerId) and add .is-dragging.
   - On pointermove, write --dk-dx = dx, --dk-dy = dy * 0.35, --dk-rz = dx * 0.08deg, --dk-ry = -dx * 0.14deg.
   - On pointerup: if |dx| >= threshold (default 82px), fling along the drag direction (±220px, rz ±18deg, ry ∓26deg, opacity 0), then after 220ms execute order.push(order.shift()), re-render the stack, and fire onChange; below threshold, re-render to smoothly snap back.
   - On pointercancel: unconditionally treat as cancelled — never fling, immediately snap back to rest.
   - Set tabindex="0" on the container, support ArrowRight / Space to fling right and ArrowLeft to fling left, and expose .next().
4. Reduced motion:
   - Under prefers-reduced-motion: reduce, remove perspective and transition for clean, vertigo-free card switching.

Hard Constraints:
- Must handle pointercancel by forcing a snap-back; never leave a card stuck suspended mid-air.
- Must disable transition while dragging for zero-lag tracking, and set touch-action: pan-y so vertical page scrolling is not blocked.
- All position and pose animations must use transform and opacity only.

Acceptance Criteria:
- Four cards stack with clear 3D depth and bottom peek edges; dragging the top card tilts and yaws smoothly in 3D, snapping back on small drags and cleanly flinging out on large drags while the next card promotes seamlessly.
- Triggering a system gesture interruption (pointercancel) immediately snaps the top card back safely without accidental cycling or getting stuck.
- Clicking the next button or pressing Space/Arrow keys cycles smoothly; reduced motion switches cleanly without motion sickness.

## Do NOT Do

- Do NOT omit `pointercancel` handling — if mobile OS gestures hijack the pointer, the top card will stay stuck mid-air forever.
- Do NOT leave CSS `transition` active during dragging — the card will lag behind the finger as if stuck in glue.
- Do NOT set `touch-action: none` on the container — users won't be able to scroll the page over the card deck.
