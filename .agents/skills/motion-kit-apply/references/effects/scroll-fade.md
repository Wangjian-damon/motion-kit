---
id: scroll-fade
name: Scroll Edge Fade Mask
layer: motion
nature: Direction
platform: both
source: Linear / Vercel scrollable tabs (dynamic mask-image stops + ResizeObserver)
---

# Scroll Edge Fade Mask (scroll-fade)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-background-coupling Scroll Edge Fade Mask. A pure function computes start/end feathering pixels from scroll position and remaining overflow and writes them to `--sf-a` / `--sf-b`, driving a linear transparent CSS `mask-image` gradient; at the start or end edge, feathering shrinks continuously to `0`, blending seamlessly over any backdrop.

Implementation:
1. Pure function `scrollFadeStops(scrollPos, scrollSize, clientSize, edge = 28)`:
   - If `maxScroll = scrollSize - clientSize <= 1` (no overflow or subpixel rounding tolerance), return `{ start: 0, end: 0 }`.
   - `pos = clamp(scrollPos, 0, maxScroll)`, `rem = maxScroll - pos`.
   - Return `{ start: Math.min(edge, pos), end: Math.min(edge, rem) }`.
2. CSS Mask rules (include both `mask-image` and `-webkit-mask-image`):
   - Horizontal (default): `linear-gradient(to right, transparent 0, #000 var(--sf-a, 0px), #000 calc(100% - var(--sf-b, 0px)), transparent 100%)`.
   - Vertical (`axis="y"`): change gradient direction to `to bottom`.
   - Hide native scrollbars (`scrollbar-width: none` + `::-webkit-scrollbar { display: none }`) to keep the edge clean.
3. Controller:
   - Attach a `passive` `scroll` listener and a `ResizeObserver`, calling `scrollFadeStops` and writing `--sf-a` / `--sf-b`.
   - Compute once immediately on init; `destroy()` unbinds listeners and disconnects the `ResizeObserver`.

Hard Constraints:
- Must use transparent `mask-image`; never cover edges with pseudo-elements using hardcoded background colors.
- Must observe both `scroll` and `ResizeObserver`, returning `0` for both stops when `scrollSize - clientSize <= 1`.

Acceptance Criteria:
- At the far left, the left edge is crisp (`0px` fade) while the right edge softens over `28px`; in the middle, both edges fade `28px`; at the far right, the right edge fades continuously down to `0` without obscuring the last item's text.
- Over any gradient or glass backdrop, edges remain cleanly transparent with no solid color patches; widening the window until overflow disappears removes both fades automatically.

## Do NOT Do

- Do NOT overlay `linear-gradient(to right, #07090d, transparent)` on top of the container — it breaks immediately on any light or gradient background.
- Do NOT hard-switch `0px <-> 28px` with `if (pos > 0)` at scroll endpoints — the edge flashes abruptly instead of gliding smoothly via `Math.min(edge, pos)`.
- Do NOT forget `-webkit-mask-image` — unprefixed `mask-image` alone fails on some Safari versions.
