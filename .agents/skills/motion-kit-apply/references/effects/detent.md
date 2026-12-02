---
id: detent
name: Discrete Detent Slider
layer: mobile
nature: Weight
platform: both
source: iOS / Apple Watch Crown discrete detents (immediate notch commit + haptic tick)
---

# Discrete Detent Slider (detent)

## Framework-Agnostic Implementation Spec

Implement a discrete detent slider control: N discrete stops, direct pointer tracking, immediate commit on each step crossing, and a subtle haptic pulse.

Core Principle: Quantize continuous pointer position into integer steps and snap on release. No inertia physics — only "position -> nearest step" rounding and a very short snap transition.

  <div class="detent" data-n="5" data-value="2">
    <div class="detent__track"><i class="detent__fill"></i></div>
    <i class="detent__knob"></i>
  </div>

Implementation:
- Progress has only one representation: CSS variable --p ∈ [0, 1], the only variable JS writes. Fill bar width: calc(var(--p) * 100%), knob left: calc(var(--p) * 100%).
- While dragging: compute current step from pointer's absolute position relative to the track via Math.round(t * (n - 1)); never accumulate dx (accumulates error at track edges). Use Pointer Events + setPointerCapture.
- Call onSnap(i) immediately upon crossing a step without waiting for release. Dragging across all 5 steps from 0 should fire 1, 2, 3, 4 sequentially.
- All state changes must route through one set(i) function: clamp, check changed, write CSS variable, update data-value, and trigger buzz(6) + onSnap only when the step actually changes. Call set(currentStep) on release to finalize — if already settled on that step during drag, this call must be a no-op.
- Add .dragging to the container while dragging: the knob's snap transition (160ms, slight overshoot) must be disabled during drag, while the knob applies scale(1.18) to show it is grabbed; remove the class on release to restore the transition.
- Draw all N - 1 tick marks using a single repeating-linear-gradient rather than creating N DOM nodes; clip the final edge tick with a mask.
- Haptics are a progressive enhancement: call navigator.vibrate(6) only when present (silent on iOS). Under prefers-reduced-motion, do not vibrate and make the snap transition instant while preserving everything else.

Hard Constraints:
- Single source of truth for state (cur inside set); nowhere may value be mutated bypassing set.
- onSnap must not fire when setting the initial value on mount; read initial value from data-value.
- Must also support desktop mouse dragging (this is a UI control, not a touch-only gesture).
- teardown must remove all listeners.

Acceptance Criteria:
- Dragging 5 steps from 0 to the end: onSnap fires [1, 2, 3, 4] in order, with no extra callback on release.
- Dragging halfway and reversing: already-settled steps do not re-fire; fires only when crossing into a new step.
- Zero-lag knob tracking while dragging; 160ms snap settle on release.
- Browsers without vibrate support throw no errors and display complete tick marks.

## Do NOT Do

- Do NOT fake this with CSS `input[type=range]` — its event granularity cannot trigger immediate per-step commits, and styling custom knobs and ticks costs more than building it directly.
- Do NOT run heavy work (network requests, list reflows) inside `onSnap` — it may fire multiple times within one frame; callers should debounce themselves while the control faithfully reports transitions.
- Do NOT add damping or inertia to dragging — this control requires deterministic step-by-step precision; inertia makes "which step am I on" unpredictable.
