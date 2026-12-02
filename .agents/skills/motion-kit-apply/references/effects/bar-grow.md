---
id: bar-grow
name: Data Bar Scale Growth
layer: motion
nature: Rhythm
platform: both
source: Linear / Stripe analytics dashboards (compositor scaleX/scaleY + 320ms capped stagger)
---

# Data Bar Scale Growth (bar-grow)

## Framework-Agnostic Implementation Spec

Implement a zero-reflow table bar / column chart data growth animation (zero charting library dependencies).

Core Principle: Keep the fill bar at a fixed 100% width and grow it on the compositor layer using transform: scaleX(var(--bar-p)) (scaleY for vertical bars), strictly cap entrance stagger at 320ms, and transition in place on data updates without resetting to zero.

Implementation:
1. Pure functions:
   - barRatio(value, max = 100): return 0 if value or max is non-finite or max <= 0, otherwise clamp(value / max, 0, 1).
   - barStagger(index, step = 36, cap = 320): return 0 if index <= 0, otherwise Math.min(cap, Math.round(index * step)).
2. Structure and CSS:
   - Track .bar: position: relative; overflow: hidden; border-radius: 999px; height: 8px;
   - Fill .bar-fill: display: block; width: 100%; height: 100%; transform-origin: 0 50%; transform: scaleX(0); transition: transform 560ms cubic-bezier(0.22, 1, 0.36, 1); transition-delay: var(--bar-d, 0ms);
   - Active state .bar.is-in .bar-fill: transform: scaleX(var(--bar-p, 0));
   - Vertical column variant .bar--vertical: transform-origin: 50% 100%, transitioning scaleY(0) -> scaleY(var(--bar-p, 0)).
3. Triggering and updates:
   - On mount, write --bar-p and --bar-d, and use IntersectionObserver (once: true) to add .is-in upon entering the viewport.
   - Once entrance finishes (around stagger + 520ms), immediately reset --bar-d to 0ms.
   - On subsequent data updates, overwrite --bar-p directly (without removing .is-in) so bars smoothly scale in place from the old ratio to the new ratio.

Hard Constraints:
- Never animate width or height — must use transform: scaleX / scaleY on the compositor.
- Table row stagger delay must be capped at <= 320ms and cleared after entrance to avoid sluggish subsequent updates.
- Numeric value columns must set font-variant-numeric: tabular-nums to prevent number/bar alignment jitter.
- Under prefers-reduced-motion: reduce, compress transition duration to 1ms, clear delay to 0ms, and display final ratios immediately.

Acceptance Criteria:
- When a 20-row table enters the viewport, rows 1–9 grow in a smooth diagonal wave while rows 10–20 finish together at the 320ms cap, with the entire table settled within 0.9s.
- When switching data periods, all bars scale smoothly in place to new values with zero delay and without resetting to 0.
- Passing negative numbers, NaN, or max = 0 safely clamps bars to 0 without throwing or overflowing.
- Under reduced motion, bars appear immediately at accurate proportions.

## Do NOT Do

- Do NOT animate `width` or `flex-basis` — triggering layout reflow across dozens of table rows simultaneously will drop frames.
- Do NOT accumulate stagger indefinitely across long tables — waiting 1.5s for row 30 to appear ruins dashboard readability.
- Do NOT reset bars to 0 and regrow them on data updates — that creates visual noise; in-place delta transitions communicate the actual change.
