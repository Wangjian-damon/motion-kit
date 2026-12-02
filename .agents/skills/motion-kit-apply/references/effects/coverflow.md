---
id: coverflow
name: 3D Cover Flow Gallery
layer: 3d
nature: Direction
platform: both
source: Apple iTunes / macOS Cover Flow (pure offset pose + click/drag/keyboard)
---

# 3D Cover Flow Gallery (coverflow)

## Framework-Agnostic Implementation Spec

Implement a zero-dependency 3D Cover Flow gallery (Cover Flow 3D Gallery).

Core Principle: Stack all cards in the same grid cell inside a stage with perspective: 820px, compute (x, z, ry, scale, opacity, zIndex) from each card's signed center-relative offset = i - active via a pure function into CSS variables, and route side-card clicks, horizontal drags, and left/right arrow keys through one unified entry point.

Implementation:
1. Pure function coverflowPose(offset):
   - offset === 0 (center focus): { x: 0, z: 54, ry: 0, scale: 1, opacity: 1, zIndex: 100 }.
   - offset !== 0: s = offset < 0 ? -1 : 1, a = Math.abs(offset);
     x = s * (76 + (a - 1) * 44);
     z = -(38 + a * 34);
     ry = -s * 42 (left cards +42deg, right cards -42deg, angled inward toward center);
     scale = Math.max(0.68, 0.86 - (a - 1) * 0.08);
     opacity = Math.max(0, 1 - a * 0.24);
     zIndex = Math.max(1, 100 - Math.round(a * 10)).
2. CSS structure and compositor transitions:
   - Stage container: perspective: 820px; display: grid; place-items: center; touch-action: pan-y; user-select: none;
   - Each card: grid-area: 1 / 1; transform: translate3d(var(--cf-x), 0, var(--cf-z)) rotateY(var(--cf-ry)) scale(var(--cf-s)); opacity: var(--cf-o);
   - Transition only transform (420ms cubic-bezier(0.22, 1, 0.36, 1)) and opacity (360ms ease-out), highlighting the center card with an accented border and shadow.
3. Unified interaction entry select(idx):
   - Clicking any card calls select(i) directly;
   - pointerdown records startX; pointerup steps left/right by one if |dx| > 36; pointercancel resets drag state;
   - Set tabindex="0" on the container and listen for ArrowLeft / ArrowRight.
4. Reduced motion:
   - Under prefers-reduced-motion: reduce, switch stage to display: flex; gap: 8px; overflow-x: auto; perspective: none; and set all cards to transform: none; opacity: 1; transition: none; for a fully readable horizontal row.

Hard Constraints:
- Must write both zIndex and translateZ so the center card always stays on top for both rendering and click hit-testing.
- Never animate left / top / width / margin; all positional transitions must use transform and opacity.
- Must preserve touch-action: pan-y so vertical scrolling on mobile pages is not blocked.

Acceptance Criteria:
- The initial center card faces forward prominently while left and right cards tilt inward symmetrically at 42° receding into depth without clipping or Z-fighting.
- Clicking any side card, dragging horizontally >36px, or pressing Left/Right arrow keys while focused smoothly shifts focus and fires onChange.
- Enabling reduced motion automatically degrades to an un-animated horizontal row with non-overlapping cards.

## Do NOT Do

- Do NOT invert the sign of `rotateY` on the left and right cards — outward-flaring cards completely destroy the focal wrap-around feel.
- Do NOT rely solely on `translateZ` without setting `z-index` — under Safari and certain GPU compositors, later DOM cards will intercept clicks meant for the center card.
- Do NOT disable only `transform` under `prefers-reduced-motion` without changing `grid-area: 1/1` to a `flex` row — otherwise all covers stack into an unreadable pile.
