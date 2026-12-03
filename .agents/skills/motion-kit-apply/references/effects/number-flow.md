---
id: number-flow
name: Live Rolling Number Flow
layer: motion
nature: Rhythm
platform: both
source: NumberFlow (@barvian) digit-diff rolling (ones-anchored keys + tabular-nums + aria-label isolation)
---

# Live Rolling Number Flow (number-flow)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-dependency Live Rolling Number Flow component for pricing toggles (monthly/yearly), live balances, KPIs, and counters. Tokenize formatted numeric strings into stable slots indexed leftward from the ones place (`int-0, int-1, ...`) and rightward for decimals (`frac-0, frac-1, ...`), attach a 0-9 vertical CSS digit reel per digit slot, and on updates reuse existing slot nodes while modifying only the CSS `--digit` variable of changed digits so unchanged digits stay completely motionless.

Implementation:
1. Pure functions `tokenizeNumber(formattedStr)` and `diffNumberFlow(prevStr, nextStr, prevVal, nextVal)`:
   - Split prefix (`$` / `€`), minus sign, integer digits, thousands commas, decimal point, fractional digits, and suffix (`/mo` / `%`).
   - Key integer digits leftward from the ones place (`int-0` = ones, `int-1` = tens, `int-2` = hundreds...) and fractional digits rightward (`frac-0`, `frac-1`...).
   - Mark `changed = true` only when a digit slot's numeric value differs from the previous token at the same key.
2. DOM & CSS (zero rAF frame-by-frame text rewriting):
   - Container: `display: inline-flex; align-items: baseline; font-variant-numeric: tabular-nums; line-height: 1.15;`
   - Single-digit viewport: `display: inline-block; height: 1.15em; overflow: hidden; vertical-align: bottom;`
   - Inner 0-9 reel: `display: flex; flex-direction: column; transform: translate3d(0, calc(var(--digit) * -1.15em), 0); transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);`
   - Apply `.is-static` (`transition: none`) on initial mount so digits land silently without rolling up from `0`.
3. Screen-reader isolation:
   - Write the full formatted string to the container's `aria-label` (e.g., `aria-label="$1,280.00"`) on every update.
   - Set `aria-hidden="true"` on every visual slot and 0-9 digit reel.

Hard Constraints:
- Must set `font-variant-numeric: tabular-nums` to prevent horizontal width jitter.
- Must key integer digits from the ones place leftward so `$99 -> $100` adds a hundreds digit without scrambling existing lower digits.
- Must isolate 0-9 digit reels with `aria-hidden="true"` and expose the plain formatted string via `aria-label`.
- Under `prefers-reduced-motion: reduce`, compress reel transitions to `1ms` so values snap cleanly without rolling.

Acceptance Criteria:
- Updating `$128` to `$129` rolls only the ones digit (`8 -> 9`) while `$`, `1`, and `2` stay pixel-still.
- Updating `$99` to `$100` smoothly adds the hundreds slot without scrambling tens/ones digits.
- Rapidly toggling values 5 times redirects reels smoothly mid-flight with zero lag accumulation.
- Inspecting the accessibility tree announces only the clean formatted value, never `0123456789`.

## Do NOT Do

- Do NOT rebuild the entire `innerHTML` on each number update — recreating reels kills transitions on unchanged digits and causes reels to snap from 0.
- Do NOT key integer digits from left to right — adding or removing a digit scrambles every column.
- Do NOT leave the 0-9 reel spans exposed to screen readers without `aria-hidden="true"`.
