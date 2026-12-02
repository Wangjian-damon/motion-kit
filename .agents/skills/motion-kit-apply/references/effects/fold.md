---
id: fold
name: 3D Paper Fold Panel
layer: 3d
nature: Direction
platform: both
source: Origami 3D disclosure (top-hinge rotateX + automatic inert focus management)
---

# 3D Paper Fold Panel (fold)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-library 3D Paper Fold expand/collapse panel with full accessibility and a flat reduced-motion fallback. The parent container provides `perspective`, while the panel hinges from its top edge (`transform-origin: 50% 0%`) via `rotateX(-92deg -> 0deg)` and uses native `inert` when collapsed to isolate focus and pointer hits completely.

Implementation:
1. Structure: `.fold` (`perspective: 900px`) containing `.fold-head` (trigger header) and `.fold-panel` (collapsible content).
2. CSS 3D hinge:
   - `.fold-panel`: `transform-origin: 50% 0%; transform: rotateX(-92deg); opacity: 0; transition: transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out;` (use `-92deg` instead of `-90deg` to prevent a `1px` residual gap under high-DPI perspective).
   - `.fold.is-open .fold-panel`: `transform: rotateX(0deg); opacity: 1;`.
   - Chevron icon `.fold-chev` rotates smoothly by `180deg` when `.is-open` is active.
3. Interaction & accessibility state machine:
   - Header sets `role="button"`, `tabindex="0"`, `aria-expanded="false|true"`, supporting `click` as well as `Enter` and `Space` keyboard toggles (`Space` must call `preventDefault()` to prevent page scrolling).
   - On initial collapsed state and every collapse, set `panel.inert = true` and `panel.setAttribute('aria-hidden', 'true')`; on expand, set `panel.inert = false` and `aria-hidden="false"`.

Hard Constraints:
- The collapsed panel must set `panel.inert = true` so inner elements cannot receive `Tab` focus or accidental clicks.
- The parent container must declare `perspective`, and the panel must set `transform-origin: 50% 0%`.
- Under `prefers-reduced-motion: reduce`, apply a flat zeroed-out 3D fallback: remove all `rotateX` perspective and transitions (`transform: none`) and toggle visibility flatly without stalling at an intermediate angle.

Acceptance Criteria:
- Clicking the header or pressing `Enter`/`Space` unfolds the panel in 3D along the header's bottom edge over `380ms` with no `1px` seam.
- When collapsed, pressing `Tab` skips directly past all buttons inside the panel.
- In reduced-motion mode, the panel toggles cleanly and flatly with zero 3D rotation.

## Do NOT Do

- Do NOT simulate folding with `max-height: 0 -> 999px` — velocity is distorted and the first half of collapsing stalls with an empty wait.
- Do NOT set only `opacity: 0` when collapsed without `inert` — it leaves a keyboard focus trap inside an invisible panel.
- Do NOT forget `preventDefault()` on the `Space` key — otherwise pressing Space to toggle the panel scrolls the page down by a full viewport.
