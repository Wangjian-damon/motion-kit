---
id: fluid-height
name: Fluid Height Container
layer: motion
nature: Continuity
platform: both
source: Family App drawers & step modals (ResizeObserver inner measurement + zero-jump mount)
---

# Fluid Height Container (fluid-height)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-dependency Fluid Height Container using a two-layer architecture (outer clipping shell + inner unconstrained content block). A `ResizeObserver` tracks the inner block's exact subpixel height and writes it to the outer CSS variable `--fh`, settling silently on the first frame and smoothly breathing over `320ms` on subsequent content changes.

Implementation:
1. Pure function `clampHeight(h, min = 0, max = 4000)`:
   - Clamp to `[min, max]`, round to 1 decimal place, and fall back to `min` for non-finite values.
2. Two-layer structure & CSS:
   - Outer container: `overflow: hidden; height: var(--fh, auto); transition: height 320ms cubic-bezier(0.22, 1, 0.36, 1);`.
   - First-frame silent class `.is-init`: `transition: none;`.
   - Inner container: normal document flow with no fixed height, expanding freely with its content.
3. `ResizeObserver` controller:
   - On mount, add `.is-init` to the outer shell first and observe only the inner node (never the outer shell itself).
   - On each callback, read `inner.getBoundingClientRect().height`, clamp it via `clampHeight`, and write `--fh: <h>px` to the outer shell.
   - After the first measurement completes, remove `.is-init` on the next `requestAnimationFrame` so subsequent content changes transition smoothly.
   - `destroy()` calls `ro.disconnect()` to clean up observation.
4. Reduced-motion:
   - `prefers-reduced-motion: reduce` compresses the transition duration to `1ms` while keeping height accurate and unclipped.

Hard Constraints:
- Must separate the outer clipping shell from the inner measured node; never attach `ResizeObserver` to the outer shell itself, which locks its height.
- Must enforce first-frame silent protection so initial render never jitters or expands from `0px`.
- Never use `max-height: 9999px` hacks instead of true height measurement.

Acceptance Criteria:
- On initial render, the container fits content height immediately with zero unwanted expand animation.
- Switching between steps or collapsible content of varying lengths smoothly animates outer height over `320ms` without clipping bottom text descenders or leaving a dead collapse delay.
- With reduced motion enabled, height snaps immediately to the new size; on unmount, `ResizeObserver` disconnects cleanly.

## Do NOT Do

- Do NOT fake height animation with `max-height: 0 <-> 1000px` — when actual content is only `120px` tall, the first 80% of the collapse duration shows nothing happening.
- Do NOT bind `ResizeObserver` to the outer element that has `height: var(--fh)` — it locks itself and can never expand.
- Do NOT use `offsetHeight` and drop fractional pixels — on high-DPI displays, the bottom `1px` of the last line of text is often clipped.
