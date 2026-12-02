---
id: pop
name: Pure CSS @starting-style Popover
layer: motion
nature: Continuity
platform: both
source: Modern CSS Popover API (@starting-style + transition-behavior: allow-discrete)
---

# Pure CSS @starting-style Popover (pop)

## Framework-Agnostic Implementation Spec

Core Principle:
Build pure CSS popover enter/exit transitions using zero JS animation code. A pure CSS state machine allows `display` to participate in transitions (`allow-discrete`) while `@starting-style` declares the initial "before shown" origin state.

Implementation:
1. CSS:
   - `.pop`: `opacity: 1; transform: translate3d(0, 0, 0) scale(1); transition: opacity 160ms cubic-bezier(0.22, 1, 0.36, 1), transform 240ms cubic-bezier(0.22, 1, 0.36, 1), display 240ms allow-discrete; display: block;` (`display` must be listed in `transition`, otherwise toggling is instantaneous).
   - `@starting-style { .pop { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.97); } }`
   - `.pop[hidden], .pop.is-closing { opacity: 0; transform: translate3d(0, 8px, 0) scale(0.97); display: none; }`
2. Behavior:
   - Toggle visibility solely through `display` (`hidden` attribute / `style.display` / `v-show`) without unmounting the node. Entry plays automatically via `@starting-style`; exit uses `allow-discrete` to defer flipping `display` to `none` until the transition finishes.
   - Do not use conditional unmounting (`v-if` / `&&`), which destroys the node before exit transitions can play.
   - Drive popover state solely with classes and CSS variables, never inline styles—inline `opacity`/`transform` overrides `@starting-style` and suppresses the entry start state.

Hard Constraints:
- Explicitly declare `display` with `allow-discrete` in the `transition` list.
- Provide both `[hidden]` and `.is-closing` selectors for the exit end state (covering both pure-HTML `[hidden]` and two-stage JS class flows).
- Browsers without `@starting-style` support simply show/hide immediately—do not polyfill.

Acceptance Criteria:
- `el.hidden = false` -> popover fades and rises from `8px` below at `scale(0.97)` over `160–240ms`.
- `el.hidden = true` -> popover finishes fading out before leaving layout (`el.getBoundingClientRect()` remains non-empty during `transitionrun` and becomes empty after completion).
- `getComputedStyle(el).display` visibly flips between `'none'` and `'block'` before and after toggling.
- In unsupported browsers, the popover appears/disappears instantly with intact functionality.

## Do NOT Do

- Do NOT combine `@starting-style` with JS entry class toggling (the two-stage bottom-sheet pattern) — mixing them causes initial states and JS classes to overwrite each other.
- Do NOT use `@starting-style` for initial above-the-fold page load reveals — it is meant for user-triggered reveals; use an `IntersectionObserver` entrance pattern for initial page reveals.
- Do NOT replace `display: none` on exit with `visibility` or `opacity: 0` — the element remains in layout and intercepts clicks underneath, breaking popover semantics.
