---
id: seg
name: Sliding Segmented Control
layer: motion
nature: Continuity
platform: both
source: iOS UISegmentedControl (single CSS index variable + overshoot curve)
---

# Sliding Segmented Control (seg)

## Framework-Agnostic Implementation Spec

Core Principle:
Build an iOS-style Sliding Segmented Control supporting smooth capsule sliding across any number of equal-width options. Position is a discrete index (`0..n-1`) while visuals use continuous compositor translation: the container writes item count `--seg-n` and active index `--seg-i`, and the slider computes its own width in pure CSS and moves via `translate3d(calc(var(--seg-i) * 100%), 0, 0)` with zero pixel measurement.

Implementation:
1. Structure: a relatively positioned container holding 1 absolutely positioned slider element + `N` equal-width option buttons (`display: grid; grid-template-columns: repeat(var(--seg-n), 1fr)`).
2. Slider styles:
   - `position: absolute; top: 4px; bottom: 4px; left: 4px; pointer-events: none;`
   - `width: calc((100% - 8px) / var(--seg-n));`
   - `transform: translate3d(calc(var(--seg-i, 0) * 100%), 0, 0);`
   - `transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);`
3. Option buttons:
   - Must include `type="button"`, `role="tab"`, and `aria-selected`, with `position: relative; z-index: 1;`.
   - Highlight active text color in sync with the slider.
4. State management:
   - Clamp index to `0..n-1`; update `--seg-i`, active class, and `onChange` callback only when `targetIndex !== currentIndex`.
   - Provide programmatic `select(index, silent)` where `silent = true` syncs the view without firing `onChange`.

Hard Constraints:
- Never measure `offsetLeft` or `getBoundingClientRect()` in JS to position equal-width sliders (breaks on window resize).
- Never animate `left`; movement must use `transform: translate3d`.
- Under `prefers-reduced-motion: reduce`, compress slider `transition-duration` to `1ms` (instant snap; never hide the slider).

Acceptance Criteria:
- Clicking any option smoothly slides the pill underneath it within `200ms` with zero jump or pixel drift.
- Resizing browser width keeps the pill aligned with the active slot automatically without a `resize` listener.
- Re-clicking the currently selected option does not re-trigger `onChange`.
- Clicking inside a `<form>` does not trigger form submission.

## Do NOT Do

- Do NOT import Framer Motion `layoutId` just for this control — a single line of `translate3d(calc(i * 100%), 0, 0)` across equal-width slots is lighter, steadier, and jitter-free.
- Do NOT allow the slider to receive pointer events (omitting `pointer-events: none` swallows clicks).
- Do NOT force this equal-width formula onto uneven tab bars with vastly different label lengths — variable-width tabs should use measurement or View Transitions instead.
