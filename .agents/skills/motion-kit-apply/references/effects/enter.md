---
id: enter
name: Viewport Staggered Reveal
layer: motion
nature: Rhythm
platform: both
source: Framer Motion whileInView (IntersectionObserver + 70ms capped stagger)
---

# Viewport Staggered Reveal (enter)

## Framework-Agnostic Implementation Spec

Implement viewport scroll-reveal: elements translate and fade in once upon entering the viewport using IntersectionObserver, zero dependencies.

Core Principle: Use a visibility observer to decide "time to enter" and CSS transitions for the motion. Decouple timing from animation; never compute positions manually in scroll events.

  CSS pre-hidden (with fallback ensuring visibility when JS is absent, see below):
    .enter { opacity: 0; transform: translate3d(0, 16px, 0);
             transition: opacity 380ms cubic-bezier(0.22,1,0.36,1),
                         transform 380ms cubic-bezier(0.22,1,0.36,1); }
    .enter.is-in { opacity: 1; transform: translate3d(0, 0, 0); }
    .enter.is-done { will-change: auto; }

Implementation:
- IntersectionObserver with threshold 0.15 and rootMargin '0px 0px -8% 0px' (elements must enter 8% further into the viewport before triggering so half the animation doesn't happen off-screen).
- Add .is-in on the next requestAnimationFrame after intersection — adding the class in the same frame an element is inserted into the DOM gets coalesced by the browser, starting directly at the end state so the transition silently fails.
- once defaults to true: unobserve after triggering.
- Fallback when IntersectionObserver is unavailable: immediately trigger callback on all elements to ensure content stays visible (animation may be missing, content must never disappear).
- prefers-reduced-motion: skip the observer and add .is-in directly.
- Stagger (batch of multiple elements):
  - Write inline transition-delay = i * 70ms in array order, capped at 600ms.
  - Still add .is-in after rAF.
  - After transitionend: add .is-done to clear will-change, and reset inline transitionDelay to '' — otherwise the stagger delay slows down every subsequent transition on that element (including press feedback), making the whole page feel half a beat slow.
  - Since transitionend does not always fire (interrupted or duration compressed to 1ms), add a setTimeout(900) fallback.

Hard Constraints:
- Initial hiding must live only on the CSS .enter class, never pre-hidden by JS — if JS fails, elements must stay visible.
- will-change exists only during the animation and must be released by .is-done.
- Do not apply this class to elements already driven by transform (tilt/magnetic), as the initial translate3d will overwrite their transform.

Acceptance Criteria:
- On page refresh: above-the-fold elements reveal immediately (without waiting for scroll); below-the-fold elements reveal once 15% visible.
- Stagger: 5 batched elements enter 70ms apart; the 10th element's delay never exceeds 600ms.
- After entrance finishes, getComputedStyle(el).transitionDelay is '0s' and will-change is auto.
- With JS disabled: all content is visible (only animation missing).
- prefers-reduced-motion: zero translation, zero fade, content immediately visible.

## Do NOT Do

- Do NOT check `getBoundingClientRect` every frame inside a `scroll` event — `IntersectionObserver` is scheduled by the compositor off the main thread and is the only proper trigger for viewport reveals.
- Do NOT give above-the-fold elements a stagger delay — staggering initial above-the-fold content is wasted wait time; initial load should have one cohesive phase.
- Do NOT make reveals symmetric with exit animations — playing an exit animation when leaving the viewport is an anti-pattern that makes content repeatedly vanish and reappear as users scroll back up.
