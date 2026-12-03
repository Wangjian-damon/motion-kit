---
id: anchor-popover
name: Anchored Popover & Viewport Flip
layer: motion
nature: Direction
platform: both
source: CSS Anchor Positioning (position-area + flip-block) + pure-function viewport flip & trigger-origin fallback
---

# Anchored Popover & Viewport Flip (anchor-popover)

## Framework-Agnostic Implementation Spec

Implement a zero-dependency anchored popover / dropdown panel with automatic viewport edge flipping and trigger-aligned restrained scale entrance (no Floating UI runtime required).

Core Principle: Use native CSS Anchor Positioning (`position-area` + `position-try-fallbacks: flip-block`) where supported, and fall back to a pure-function geometric solver that computes viewport-safe `(x, y)` coordinates, flips sides on vertical overflow, clamps horizontally, and sets `transform-origin` directly onto the trigger center so `scale(0.95) -> 1` blooms straight from the button.

Implementation:
1. Pure function `placeAnchored(anchorRect, popRect, viewport, { placement = 'bottom-start', gap = 8, padding = 8 })`:
   - Try preferred side (`belowY = anchor.top + anchor.height + gap` or `aboveY = anchor.top - pop.height - gap`); flip `side` and set `flipped = true` if the preferred side overflows and the opposite side fits.
   - Align horizontally (`start` / `center` / `end`) and clamp within `[padding, viewport.width - pop.width - padding]`.
   - Compute `originX = clamp(((anchorCenterX - x) / pop.width) * 100, 8, 92)` and `originY = side === 'top' ? 100 : 0` to output `origin = "${originX}% ${originY}%"`.
2. Native CSS Anchor Positioning path (progressive enhancement):
   - Anchor sets `anchor-name: --trigger-a`; popover sets `position-anchor: --trigger-a; inset: auto; position-area: block-end span-inline-end; position-try-fallbacks: flip-block, flip-inline;`.
   - Never set `left: 0` or `top: 0` on a `position-area` popover (silently breaks that axis), and never mix physical + logical tokens like `bottom span-inline-start` (evaluates to `none`).
3. Restrained entrance/exit CSS:
   - Closed: `opacity: 0; pointer-events: none; transform-origin: var(--origin); transform: translate3d(var(--x), var(--y), 0) scale(0.95);`
   - Open: `opacity: 1; pointer-events: auto; transform: translate3d(var(--x), var(--y), 0) scale(1);`
   - Transition: `opacity 140ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1)`.
4. Interaction & accessibility:
   - Sync `aria-expanded="true|false"` on the trigger; close on outside click; close on `Escape` and immediately return focus to `trigger.focus()`.

Hard Constraints:
- Never start popovers from `scale(0)` and never use `ease-in` for entrances.
- Automatically flip above the trigger when overflowing the bottom edge, switching `transform-origin` Y to `100%`.
- Under `prefers-reduced-motion: reduce`, compress transition duration to `1ms` and remove scale animation.

Acceptance Criteria:
- Triggering near the viewport bottom flips the popover above without clipping.
- Triggering near the right edge clamps the popover cleanly inside the viewport while `transform-origin` still points at the trigger center.
- Pressing Escape closes the popover and restores keyboard focus to the trigger button.

## Do NOT Do

- Do NOT set `left: 0; top: 0` on a native CSS Anchor `position-area` popover — it silently disables `position-area` along those axes.
- Do NOT mix physical and logical keywords (e.g. `bottom span-inline-start`) — browsers invalidate the entire declaration to `none`.
- Do NOT pull in a heavy positioning runtime or poll `getBoundingClientRect()` every animation frame for a lightweight popover.
