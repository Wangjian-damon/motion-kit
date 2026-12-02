---
id: glass-tap
name: Liquid Glass Tap Specular
layer: glass
nature: Feedback
platform: touch
source: iOS 26 Liquid Glass interactive touch specular (contact bloom + minimum linger)
---

# Liquid Glass Tap Specular (glass-tap)

## Framework-Agnostic Implementation Spec

Core Principle:
Build mobile touch-surface glass tap feedback using native Pointer Events + CSS custom properties with zero dependencies. Touch devices have no hover, so light does not track continuously—a tap is a bounded animation: pressing writes the light position (`200ms` gather), releasing holds briefly (`linger`), then disperses back to the resting position (`420ms`). JS only writes endpoints; CSS transitions interpolate the path.

Implementation:
1. Structure & CSS:
   - Markup: `<div class="glass" role="button">...</div>` with a pseudo-element highlight driven by two custom properties.
   - Register `@property --glass-x { syntax: '<percentage>'; inherits: true; initial-value: 30%; }` and `@property --glass-y { syntax: '<percentage>'; inherits: true; initial-value: -8%; }`.
   - `.glass::after`: `content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; mix-blend-mode: screen; background: radial-gradient(118% 88% at var(--glass-x) var(--glass-y), rgba(255,255,255,.42), rgba(255,255,255,.10) 26%, transparent 58%); opacity: .26; transition: opacity 360ms cubic-bezier(.22,1,.36,1);`.
   - Scope coordinate transitions inside `@media (hover: none), (pointer: coarse)`:
     `.glass { transition: --glass-x 420ms ease-out, --glass-y 420ms ease-out; }`
     `.glass.is-press { transition: --glass-x 200ms ease-out, --glass-y 200ms ease-out; }`
     `.glass.is-press::after { transform-origin: var(--glass-x) var(--glass-y); }`
2. Pointer behavior:
   - `pointerdown`:
     1) Measure `getBoundingClientRect()` first (before any `transform` is applied).
     2) Remove `.is-press`, force reflow (`void el.offsetWidth`), and re-add `.is-press` so consecutive taps replay cleanly.
     3) Using step 1's rect, convert `clientX`/`clientY` into percentages and write `--glass-x` / `--glass-y` via `50 + (px/w - 0.5) * 100 * 0.62`, compressing travel to `19%–81%` so the highlight never clips at edges.
   - `pointerup`: schedule dispersion after `linger - elapsedPressTime`; dispersion = remove `.is-press` and reset `--glass-x: 30%`, `--glass-y: -8%`.
   - `pointercancel`: disperse immediately without waiting.
   - Do not listen to `pointermove`; moving a finger while pressing must not move the light.

Hard Constraints:
- Both custom properties must be registered with `@property` as `<percentage>`, otherwise `transition` will not interpolate and the highlight jumps instantly.
- Measure `getBoundingClientRect()` BEFORE adding `.is-press` (which applies `scale`, altering the rect); write coordinates AFTER adding `.is-press` (otherwise it uses the longer `420ms` release duration).
- Linger duration must be counted from `pointerdown`, not `pointerup`—otherwise quick taps chop the press animation in half.
- These CSS transitions must be wrapped in `@media (hover: none), (pointer: coarse)`; desktop uses `rAF` tracking, where a transition causes the highlight to lag behind the pointer.

Acceptance Criteria:
- Tapping the upper-right corner moves the highlight past halfway within `60ms` and settles near the tap point by `200ms`.
- Dragging horizontally while pressing keeps the highlight stationary (the core point of this interaction).
- Roughly half a second after release, the highlight glides back to the upper-left corner as press deformation finishes.
- Tapping twice in a row replays the full animation on the second tap rather than doing nothing.
- Releasing immediately after pressing (`80ms` tap) still completes the full press animation without truncation.
- With `prefers-reduced-motion: reduce`, the highlight stays fixed at upper-left with no displacement or press animation.

## Do NOT Do

- Do NOT listen to `pointermove` on touch devices to track the finger — the finger physically covers the exact area you are trying to illuminate.
- Do NOT drive a CSS-transitionable property frame-by-frame with JS `rAF` — it cannot beat the compositor and costs more.
- Do NOT normalize highlight coordinates across the full `0–100%` range — highlights hitting the border look broken; compress travel into the inner `19–81%` band.
- Do NOT use `@starting-style` for this — it only applies on initial render, whereas replaying taps requires class removal plus forced reflow.
