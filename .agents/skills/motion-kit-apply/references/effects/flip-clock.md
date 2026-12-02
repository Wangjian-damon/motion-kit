---
id: flip-clock
name: 3D Split-Flap Mechanical Clock
layer: 3d
nature: Rhythm
platform: both
source: Braun / Solari split-flap display (4-layer two-stage 90° hinge fold + shadow)
---

# 3D Split-Flap Mechanical Clock (flip-clock)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-dependency 3D Split-Flap Mechanical Clock / Flip Counter. Each digit cell consists of four layers—static top half, static bottom half, top flipping flap, and bottom flipping flap—with inner glyph text set to `height: 200%` and clipped to the upper or lower half. When the value changes, only the modified digit positions trigger a two-stage 90° 3D relay flip (gravity-accelerated fold down + decelerated landing + hinge-angle darkening shadow).

Implementation:
1. Pure function `splitFlapDigits(value, pad = 2)`:
   - Clamp `pad` to `[1, 8]`; for numbers, compute `Math.max(0, Math.floor(value))` (treat non-finite values as `0`), left-pad with `'0'`, and slice to a fixed-length array; for strings, convert to uppercase, strip non-alphanumeric characters, then zero-pad and truncate.
2. Four-layer DOM and CSS 3D structure (per cell `perspective: 420px`, centered `1.5px` dark hinge seam):
   - Static top / top flap: `top: 0; height: 50%; overflow: hidden;`, inner text `height: 200%; top: 0;`.
   - Static bottom / bottom flap: `bottom: 0; height: 50%; overflow: hidden;`, inner text `height: 200%; bottom: 0;`.
   - Set `backface-visibility: hidden` on both flaps; set `transform-origin: 50% 100%` on the top flap and `transform-origin: 50% 0%` with resting `rotateX(90deg)` on the bottom flap.
3. Strict 4-layer assignment and two-stage relay animation (triggered only when `next[i] !== cur[i]`):
   - Flip start state: static top = new char, static bottom = old char, top flap = old char, bottom flap = new char.
   - Top flap `220ms cubic-bezier(0.55, 0.05, 0.9, 0.6)`: `rotateX(0deg) brightness(1)` -> `rotateX(-90deg) brightness(0.45)`.
   - Bottom flap `220ms` with `215ms` delay, `cubic-bezier(0.16, 1, 0.3, 1)`: `rotateX(90deg) brightness(0.55)` -> `rotateX(0deg) brightness(1)`.
   - After `460ms`, sync static bottom and top flap to the new character and remove the flipping state class.
4. Reduced-motion & cleanup:
   - Under `prefers-reduced-motion: reduce`, disable the two-stage flip keyframes and apply the updated value directly.
   - `destroy()` clears all pending timers to prevent memory leaks.

Hard Constraints:
- Update the four layers strictly in sequence so old and new glyphs never clash before, during, or at the midpoint of the flip.
- Only changed digit positions may animate; unchanged digits must never replay; digits must enable `font-variant-numeric: tabular-nums`.
- Flipping flaps must set `backface-visibility: hidden` and hinge-angle darkening shadows (`brightness`).

Acceptance Criteria:
- During countdowns, `+1` clicks, or random updates, only changed digits perform a crisp mechanical flip while unchanged digits remain completely still.
- Passing through the `90°` center seam shows realistic shadow darkening and a seamless handoff with no white flash or mirrored/inverted glyphs.
- With reduced motion enabled, values update cleanly without wobble; after unmounting, no leftover timer errors occur.

## Do NOT Do

- Do NOT fake a flip card by rotating a single `div` with `rotateX(-180deg)` — a real split-flap folds upper and lower halves along a horizontal center seam; rotating the whole card loses mechanical realism and flips glyphs upside down.
- Do NOT re-flip the tens or hundreds digits when only the ones digit changes — it is visually noisy and violates physical mechanics.
- Do NOT omit the `5ms` overlap between upper and lower flaps (`220ms` duration with `215ms` delay) — an exact `220ms` boundary exposes a 1-frame dark gap due to browser frame alignment.
