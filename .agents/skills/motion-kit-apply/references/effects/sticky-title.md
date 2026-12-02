---
id: sticky-title
name: Scroll-Driven Sticky Hairline
layer: mobile
nature: Direction
platform: both
source: iOS navigation bar scroll edge (CSS animation-timeline: scroll(), zero JS)
---

# Scroll-Driven Sticky Hairline (sticky-title)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement a scroll-driven sticky header shadow/hairline (hairline fades in with scroll) using pure CSS scroll-driven animation with zero JS. Scroll position directly drives the animation timeline—no scroll listeners, no `rAF`, zero JS.

Implementation:
```css
.sticky {
  position: sticky;
  top: 0;
  z-index: 40;
  /* Background and blur must be present and opaque enough from frame 0 —
     body text passes underneath the moment it sticks, and a transparent fill causes overlapping text */
  background: rgba(7, 9, 13, 0.82);
  backdrop-filter: blur(14px) saturate(140%);
}
.sticky::after {
  content: '';
  position: absolute;
  left: 0; right: 0; bottom: 0;
  height: 1px;
  background: rgba(255, 255, 255, 0.12);
  opacity: 0;
}
@supports (animation-timeline: scroll()) {
  .sticky::after {
    animation: line linear both;
    animation-timeline: scroll(nearest block);   /* must be nearest, see below */
    animation-range: 0px 48px;                    /* px, not percentage */
  }
  @keyframes line { from { opacity: 0 } to { opacity: 1 } }
}
```

Hard Constraints:
- Timeline must use `scroll(nearest block)`. `scroll(root)` targets the document scroller, whereas sticky headers almost always live inside an `overflow` container—the container scrolls while `root` stays at `0`, leaving the hairline permanently invisible with zero errors.
- `animation-range` must use `px`, not percentages: percentage denominators span the full scrollable height, making longer lists fade slower and collapsing the range when content is shorter than one viewport.
- Do not animate the background color (for the reason above); animate only the hairline's `opacity`.
- Wrap the entire timeline block in `@supports (animation-timeline: scroll())`: unsupported browsers simply omit the hairline while everything else works normally.

Acceptance Criteria:
- At `0px` scroll, the hairline is transparent; past `48px` scroll, it is at full opacity; in between, it transitions linearly.
- Scrolling back to the top automatically fades the hairline out (`both` fill mode requires no extra rules).
- The moment the header sticks, body text passing underneath does not bleed through (the background is solid from frame 0).
- Browsers without `scroll()` support show zero errors and no broken leftover styles, with sticky positioning and background working normally.
- Verification method: read `getComputedStyle(bar, '::after').opacity`—timeline animations do not appear in the DevTools Animations panel, so inspect computed styles directly.

## Do NOT Do

- Do NOT use a `scroll` listener + `classList.toggle('is-scrolled')` — scrolling back and forth near the threshold causes flicker (class-add/remove thrashing) and adds a main-thread listener; a scroll timeline is continuous and flicker-free.
- Do NOT animate `blur` radius — it requires both `@property` and timeline support, and missing either causes a sudden step jump at the midpoint; to "solidify", animate `background-color` instead (as proven in the glass-sticky pattern).
- Do NOT put the hairline inside `box-shadow` — shadow does not interpolate cleanly from `0` opacity and flashes full-width on frame 1; a standalone 1px pseudo-element is the smallest controllable primitive.
