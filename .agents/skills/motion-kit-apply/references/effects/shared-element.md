---
id: shared-element
name: Shared Element View Transition
layer: motion
nature: Continuity
platform: both
source: iOS App Store card expansion / View Transitions API (zero FLIP math)
---

# Shared Element View Transition (shared-element)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement a shared-element transition between a list view and a detail view: clicking a list card morphs that card smoothly into the detail page hero block, and navigating back reverses the same path. Do not write manual FLIP measurements—let the browser's View Transitions API interpolate size and position. `document.startViewTransition(cb)` captures two snapshots (old state before the callback, new state after the callback resolves); for any element sharing the same `view-transition-name` in both snapshots, the browser automatically creates a `::view-transition-group(name)` pseudo-element and interpolates `width`/`height`/`transform` between them with zero rectangle measurements.

Implementation:
1. Define a template class assigning `view-transition-class: xf` and reading `view-transition-name` from a CSS custom property:
   ```css
   .xf { view-transition-name: var(--xf, none); view-transition-class: xf; }
   ```
2. Write a pure sanitizer turning any seed into a valid CSS identifier (invalid names inside custom properties silently collapse to `none`):
   - Replace all `[^A-Za-z0-9_-]` with `-` and strip leading/trailing `-`;
   - If the stripped string is empty (e.g., `*` or non-ASCII characters), do not use a fixed placeholder—compute an FNV-1a 32-bit hash of the seed in base36 and return `xf-h<hash>`;
   - If the leading character is a digit, prepend `s`;
   - Final format is `xf-<id>`.
3. Transition duration and easing must live in a preloaded stylesheet, parameterized by a custom property:
   ```css
   :root { --xf-dur: 380ms; }
   :root.xf-on::view-transition-group(*.xf) {
     animation-duration: var(--xf-dur, 380ms);
     animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
   }
   /* Disable root cross-fade so it does not layer over the growing element */
   :root.xf-on::view-transition-old(root),
   :root.xf-on::view-transition-new(root) { animation: none; }
   ```
4. Write a launcher function:
   - Feature-detect `typeof document.startViewTransition === 'function'` and run the callback directly if missing;
   - Check `matchMedia('(prefers-reduced-motion: reduce)').matches` and also run the callback directly when true (the API itself ignores this media query—measured duration stays `250ms` under reduce);
   - Add `xf-on` and set `--xf-dur` on `document.documentElement`, call `startViewTransition(cb)`, and remove the class and variable in both the resolve and reject handlers of `transition.finished`.
5. At the application layer, hand off the list item's name when opening detail (set list item to `none` and assign the same name to the detail hero), and reverse on close. Both elements must never hold the same name simultaneously.

Hard Constraints:
- Only one element at a time may hold a given `view-transition-name`; two simultaneous holders throw `InvalidStateError` (the transition aborts while the callback still runs, resulting in a hard cut and a console error).
- `::view-transition-*` rules must already exist in the stylesheet before starting; injecting a `<style>` right before the transition is ignored by browsers and falls back to `250ms`.
- DOM mutations must happen inside the callback, and asynchronous framework updates (React/Vue/Svelte) must be awaited to completion inside it; otherwise the "new snapshot" captures stale DOM with zero animation.
- `view-transition-name` must evaluate to a valid CSS `<custom-ident>`; `0`, `*`, or strings with spaces collapse to `none`.

Acceptance Criteria:
- Sampling `getComputedStyle(document.documentElement, '::view-transition-group(<name>)').width` during the transition yields monotonically increasing values from the list card width to the detail block width, with at least 4 distinct intermediate values.
- That pseudo-element's `animationDuration` equals your configured token rather than `0.25s`.
- Any other View Transition on the same page retains `0.25s` group duration (proving scope isolation).
- When `matchMedia('(prefers-reduced-motion: reduce)')` is true, clicking creates zero `::view-transition-*` animations while still switching the DOM accurately.
- After three consecutive open/close cycles, no stray toggle class or token variable remains on `document.documentElement`.

## Do NOT Do

- Do NOT hand-roll `getBoundingClientRect` + `transform` FLIP or install Framer Motion / GSAP for this — the browser already performs the exact interpolation more accurately (handling scroll containers, border-radius, and `overflow: hidden` automatically).
- Do NOT wrap the shared element in an extra fade-in/fade-out animation.
- Do NOT assign a hardcoded literal `view-transition-name` (such as `hero`) to a list of items — names will collide immediately.
- Do NOT set duration to `0s` to "disable" it — use `1ms`, because `0s` causes `finished` to resolve before pseudo-elements are constructed.
- Do NOT bolt on a fallback animation for engines without View Transitions — hard-cut directly; press feedback belongs to a separate layer.
