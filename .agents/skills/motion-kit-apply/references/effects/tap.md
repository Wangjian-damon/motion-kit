---
id: tap
name: Zero-Latency Touch Press
layer: mobile
nature: Feedback
platform: touch
source: Native iOS touch press (0ms pointerdown response + scroll-cancel guard)
---

# Zero-Latency Touch Press (tap)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement mobile zero-latency touch press feedback using native Pointer Events with zero dependencies. Map the exact frame of pointer down to a CSS class and leave deformation to CSS—you want zero-latency state switching rather than tweening, so no animation library is needed, only the right event bindings.

Implementation:
1. Add `.is-pressing` on the `pointerdown` frame itself (do not wait for `:active`—on iOS `:active` incurs an `~100ms` delay, which is where sluggishness comes from).
2. Remove `.is-pressing` on any of `pointerup` / `pointercancel` / `pointerleave` (all three are mandatory: scroll takeover fires `pointercancel` on touch, dragging out fires `pointerleave` on mouse).
3. Element CSS:
   `.pressable { touch-action: manipulation; -webkit-tap-highlight-color: transparent; transition: transform 80ms ease-out; }`
   `.pressable.is-pressing { transform: scale(0.955); }`
   Primary CTAs use `.pressable--deep`: `scale(0.92)` + `brightness(0.94)` (dimming conveys depth).
4. Optional haptics: call `navigator.vibrate(8)` on `pointerdown`, silently skipping if unsupported.
5. Attach only on coarse pointers (`matchMedia('(hover: none), (pointer: coarse)')`), letting `:active`/`:hover` handle desktop mice unless `force` is explicitly set.

Hard Constraints:
- If the element also has an entrance animation, clear `transition-delay` once entrance finishes—otherwise press rebound inherits the entrance stagger delay and feels sluggish.
- Never stack another `transform`-writing press effect on the same element (competing keyframes fight each other).
- Keep the press state active under `prefers-reduced-motion` and only compress duration to `1ms`—press confirmation is functional input feedback, not decoration, and must not be disabled.

Acceptance Criteria:
- `.is-pressing` is applied within `16ms` of press (human perception notices that `100ms` difference).
- Holding finger stays pressed; sliding off removes it; scroll takeover removes it.
- Releasing restores resting state within `80ms` with no leftover `transform` (cleaned up on teardown).
- Desktop mouse clicks do not trigger JS press logic (`:active` handles them) with zero console errors.

## Do NOT Do

- Do NOT apply the press class on `click` — that fires even later than `:active`.
- Do NOT turn `scale` into a free-for-all CSS variable tweaked per component — the two tiers (normal / deep) are a deliberate design decision to keep press depth consistent across the entire UI.
- Do NOT stack a `ripple` on the same element — ripple and scale deformation are two distinct feedback languages that fight on one node; swap one for the other instead of combining them.
