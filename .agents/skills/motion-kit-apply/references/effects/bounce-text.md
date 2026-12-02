---
id: bounce-text
name: Wave Bounce Typography
layer: fun
nature: Rhythm
platform: both
source: Playful editorial kinetic typography (32ms per-unit staggered wave)
---

# Wave Bounce Typography (bounce-text)

## Framework-Agnostic Implementation Spec

Implement a zero-library wave bounce typography effect supporting mixed CJK and Latin text (Wave Bounce Text).

Core Principle: On mount, split text once into inline-block <span> tokens (individual CJK characters / whole English words) each carrying an incrementing index --i, so hovering or toggling triggers a piano-key upward bounce staggered via transition-delay: calc(var(--i) * 32ms).

Implementation:
1. Splitting function bounceText(el):
   - Split tokens with regex match(/[\u4e00-\u9fa5]|[A-Za-z0-9]+|\s+|./gu).
   - Create <span class="bounce-u" style="--i: idx"> for each token, writing '\u00A0' for whitespace to preserve inter-word width.
   - Preserve aria-label="<original text>" on the outer container, set aria-hidden="true" on inner spans, and return restore() to revert to plain text.
2. CSS:
   - .bounce-u { display: inline-block; transition: transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1); transition-delay: calc(var(--i, 0) * 32ms); }
   - @media (hover: hover) { .bounce-text:hover .bounce-u { transform: translate3d(0, -7px, 0); } }
   - Also support .bounce-text.is-wave .bounce-u { transform: translate3d(0, -7px, 0); } for click/programmatic triggers.
3. Reduced motion:
   - @media (prefers-reduced-motion: reduce) { .bounce-u { transform: none !important; transition: none; } }

Hard Constraints:
- Every token must be display: inline-block, otherwise translateY silently fails.
- Whitespace characters must preserve their width so English words never collapse together.
- Hover rules must be wrapped inside @media (hover: hover) to prevent sticky hover states on touchscreens.
- Under prefers-reduced-motion: reduce, completely disable bouncing.

Acceptance Criteria:
- Hovering over mixed text (e.g., "Hello Motion World" or mixed Latin/CJK text) bounces each word or CJK character upward by 7px at 32ms intervals forming a smooth wave while preserving inter-word spaces.
- Screen readers read the complete title normally.
- Hovering produces zero displacement with reduced motion enabled.

## Do NOT Do

- Do NOT leave the split `<span>` elements as `display: inline` — `transform` will have zero effect.
- Do NOT re-split the DOM on every `mouseenter` — split once during initialization only.
- Do NOT set the stagger step above `80ms` — it breaks into choppy isolated hops and loses the wave feel.
