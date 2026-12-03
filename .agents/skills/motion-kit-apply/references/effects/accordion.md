---
id: accordion
name: Smooth Grid Accordion
layer: motion
nature: Continuity
platform: both
source: CSS Grid 0fr -> 1fr bidirectional disclosure + inert focus isolation (all engines, zero scrollHeight)
---

# Smooth Grid Accordion (accordion)

## Framework-Agnostic Implementation Spec

Implement a smooth, zero-dependency bidirectional accordion / collapsible disclosure panel that works consistently across Chrome, Safari, and Firefox with proper keyboard focus isolation.

Core Principle: Drive bidirectional height expansion purely with CSS Grid `grid-template-rows: 0fr -> 1fr`, pair it with a single inner wrapper carrying `min-height: 0; overflow: hidden` plus subtle opacity and 4px Y-translation, and apply `inert` to collapsed panels so keyboard focus never traps inside hidden controls.

Implementation:
1. Pure state machine `nextAccordionState(openIds, targetId, { single = true, collapsible = true })`:
   - If `targetId` is already open: keep it unchanged when `collapsible === false` and it is the only open item; otherwise remove it.
   - If `targetId` is closed: return `[targetId]` in single-open mode, or append it in multi-open mode.
2. Two-layer DOM & CSS structure (both wrappers are mandatory):
   - Outer panel: `display: grid; grid-template-rows: 0fr; transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1);`
   - Open state: `grid-template-rows: 1fr;`
   - Direct inner child: `min-height: 0; overflow: hidden; opacity: 0; transform: translate3d(0, -4px, 0); transition: opacity 140ms cubic-bezier(0.22, 1, 0.36, 1), transform 220ms cubic-bezier(0.22, 1, 0.36, 1);`
   - Open inner child: `opacity: 1; transform: none; transition-duration: 200ms, 260ms;` (fades out slightly faster on close so text does not look clipped).
   - Place inner `padding` on a child *inside* the inner clipping wrapper, never on the `0fr` shell itself.
   - Chevron indicator: `transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1)`, rotating `180deg` when open.
3. Accessibility & keyboard focus:
   - Triggers must be native `<button type="button">` elements keeping `aria-expanded="true|false"` and `aria-controls` synced.
   - Collapsed panels must set `inert` and `aria-hidden="true"`; remove `inert` when expanded.

Hard Constraints:
- Never use `max-height: 0 -> 999px` (causes dead closing lag) or JS `scrollHeight` measurement to animate `height`.
- The direct inner wrapper must specify both `min-height: 0` and `overflow: hidden`.
- Under `prefers-reduced-motion: reduce`, compress all transitions to `1ms` and remove the `translate3d` offset.

Acceptance Criteria:
- Both opening and closing track immediately with zero dead delay and interrupt cleanly on rapid clicks.
- Dynamically appending lines to an open panel grows naturally without clipping.
- Pressing Tab when collapsed never focuses links or buttons hidden inside the closed panel.

## Do NOT Do

- Do NOT put `padding` directly on the `grid-template-rows: 0fr` container — collapsed items will leave awkward leftover padding gaps.
- Do NOT toggle `display: none` immediately on close — it kills the closing transition.
- Do NOT omit `min-height: 0` on the inner grid child — without it, CSS Grid's `auto` min-size refuses to collapse to 0px.
