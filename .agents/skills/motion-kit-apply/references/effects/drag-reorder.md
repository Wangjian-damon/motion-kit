---
id: drag-reorder
name: Drag-to-Reorder List
layer: motion
nature: Weight
platform: both
source: Linear / iOS list reorder (6px dead-zone + variable shift + pointercancel safe reset)
---

# Drag-to-Reorder List (drag-reorder)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement a zero-dependency sortable list (Drag-to-Reorder) using Pointer Events and CSS variables: capture item midpoints on `pointerdown`, wait past a `6px` dead-zone before lifting (`scale(1.015)` + `transition: none`), shift siblings purely via `transform: translate3d(0, var(--shift-y), 0)`, commit the immutable reorder only on `pointerup`, and snap back unconditionally on `pointercancel`.

Implementation:
1. Pure helpers:
   - `reorderList(items, fromIndex, toIndex)`: returns a new reordered array without mutating the input, clamping out-of-bounds indices.
   - `targetSlotIndex(dragCenterY, midpoints)`: counts how many cached item midpoints `dragCenterY` has crossed, clamped to `[0, midpoints.length - 1]`.
2. Compositor CSS:
   - Resting items: `transform: translate3d(0, var(--shift-y, 0px), 0); transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);`
   - Active dragged item (`.is-dragging`): `z-index: 10; transition: none; transform: translate3d(0, var(--drag-y, 0px), 0) scale(1.015);` with subtle elevation shadow.
   - Apply `touch-action: none` only to the drag handle (`>=44x44px` touch hit target), keeping normal vertical scroll on list rows.
3. Pointer & Keyboard Lifecycle:
   - Require `|dy| >= 6px` before entering `.is-dragging`; write `--drag-y` on the active row and `--shift-y` (`±itemHeight`) on displaced siblings.
   - On `pointerup`: reset CSS variables and commit `reorderList`; on `pointercancel`: reset variables without committing.
   - Support `Alt+ArrowUp` / `Alt+ArrowDown` keyboard reordering while keeping focus on the moved item.

Hard Constraints:
- Never mutate real DOM order or React array state per `pointermove` frame.
- Always disable CSS `transition` on the actively dragged item so pointer tracking stays 1:1.
- Unconditionally cancel and snap back on `pointercancel`; compress sibling transitions to `1ms` under `prefers-reduced-motion: reduce`.

Acceptance Criteria:
- Taps moving `< 6px` never trigger accidental dragging.
- Dragging past a sibling midpoint shifts that sibling smoothly within `220ms` and commits cleanly on release.
- Triggering `pointercancel` mid-drag restores original order with zero stuck items.

## Do NOT Do

- Do NOT set `touch-action: none` on the entire list container — touch users will lose the ability to scroll the page.
- Do NOT leave `transition` enabled on the dragged item — it feels glued behind the pointer.
