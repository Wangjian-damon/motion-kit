---
id: count-up
name: Number Count-Up & Odometer
layer: motion
nature: Rhythm
platform: both
source: Stripe / Apple metrics (rAF count-up + CSS 0–9 column odometer)
---

# Number Count-Up & Odometer (count-up)

## Framework-Agnostic Implementation Spec

Implement two numeric animation strategies in the same module (pick one per use case).

Core Principle: Numeric interpolation via two selectable approaches — computing a value and updating text every frame, or writing transform once and letting the compositor finish the glide. The former is general-purpose; the latter handles dozens of simultaneous counters.

Implementation:
A. countUp (per-frame calculation, general-purpose):
- easeOutCubic: v = from + (to - from) * (1 - Math.pow(1 - t, 3)), where t = elapsed / duration.
- Duration 900ms, driven by rAF.
- Invoke onUpdate(formattedString) every frame; formatting is supplied by the caller via format.
- The final frame must write format(to) directly (exact value); floating-point drift must never display 99.9987.
- Return { cancel, promise }: cancel stops frames and resolves; promise resolves upon completion so callers can chain subsequent actions.
- prefers-reduced-motion: do not start rAF; invoke onUpdate(finalValue) immediately on frame 1 and resolve promise right away.

B. odometer (rolling digit columns, high performance):
- Convert value to string, one column per character; each digit slot builds a column of 0-9 plus a wrapping 0 (11 cells total), positioned with transform: translateY(-digit em); decimal points, commas, and minus signs are static non-scrolling slots.
- Write transform once and let CSS transition (560ms ease-out) handle the slide.
- Container height: 1em, line-height: 1, each cell flex-basis: 1em — em units require a uniform font-size across the entire strip.
- On rebuild/mount, apply .static (transition: none) first and remove it on the next frame — otherwise new columns slide from 0 to target and look like they are spinning backward.
- update(next): if string length is unchanged -> update column transforms in place; if length changed -> rebuild the whole strip (callers should initialize with equal-length placeholders).
- prefers-reduced-motion: transition is always none.

Formatting (shared by both):
- Thousands separators + decimal places + prefix/suffix; accept number input only.
- All numeric displays must use font-variant-numeric: tabular-nums, otherwise variable digit widths jostle layout to the right.

Hard Constraints:
- Neither mode animates increase/decrease color direction (+green/-red); that belongs to the caller's presentation layer.
- Web invokes the callback every frame; throttling for mini-programs/Taro belongs in the adapter layer, keeping the core platform-agnostic.
- Under prefers-reduced-motion: reduce, both modes must render the final value immediately.

Acceptance Criteria:
- countUp to 100: final frame displays exact format(to), never 99.9987.
- odometer rolling from 9 to 0: that digit wraps smoothly downward rather than reversing upward.
- 40 simultaneous odometer updates on screen: zero dropped frames (no extra DOM writes during rAF).
- Reduced motion: numbers appear immediately with zero animation frames.
- Amount 1234567.891 with decimals 2 -> "1,234,567.89".

## Do NOT Do

- Do NOT perform side effects (DOM writes, network requests) inside `format` — it runs every frame, amplifying side effects 60×.
- Do NOT use spring/overshoot easing on `countUp` — numbers overshooting past the target and bouncing back read as a display bug; save overshoot for physical controls like `detent`.
- Do NOT rebuild `odometer` columns on every update — rebuild only when digit count changes; rebuilding on every `update` throws away the entire benefit of writing `transform` once.
