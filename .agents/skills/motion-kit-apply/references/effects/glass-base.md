---
id: glass-base
name: Liquid Glass Material Base
layer: glass
nature: Material
platform: both
source: Apple Liquid Glass (low-blur high-saturation backdrop + 1.5px rim highlight)
---

# Liquid Glass Material Base (glass-base)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a pure CSS Liquid Glass material base with zero runtime dependencies. It stacks four layers—low-radius high-saturation backdrop blur, a dual-mask hollowed continuous diagonal specular rim, a `screen`-blended specular highlight, and a four-layer depth shadow—paired with a two-tier degradation contract (freeze motion under reduced motion; switch to a solid opaque fill on low-end devices).

Implementation:
1. Surface base (`.glass-surface`):
   - `position: relative; isolation: isolate; border-radius: 26px;`
   - `background: rgba(255, 255, 255, 0.068);`
   - `backdrop-filter: blur(6px) saturate(178%);` (also include `-webkit-backdrop-filter`)
   - Four-layer `box-shadow`: `inset 0 1px 0 rgba(255,255,255,0.34)`, `inset 0 -1px 0 rgba(255,255,255,0.05)`, `0 0 0 1px rgba(255,255,255,0.085)`, `0 18px 42px -18px rgba(0,0,0,0.62)`.
2. Continuous diagonal specular rim (`::before`):
   - `position: absolute; inset: 0; border-radius: inherit; padding: 1.5px; pointer-events: none;`
   - `background: linear-gradient(152deg, rgba(255,255,255,0.62) 0%, rgba(255,255,255,0.18) 28%, rgba(255,255,255,0.02) 54%, rgba(255,255,255,0.12) 82%, rgba(255,255,255,0.38) 100%);`
   - Dual-mask center cutout:
     `-webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);`
     `mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);`
     `-webkit-mask-composite: xor;`
     `mask-composite: exclude;`
3. Specular highlight (`::after`):
   - `position: absolute; inset: 0; border-radius: inherit; pointer-events: none;`
   - Driven by CSS variables `--glass-x` (default `30%`), `--glass-y` (default `-8%`), and `--glass-o` (default `0.26`):
     `radial-gradient(118% 88% at var(--glass-x) var(--glass-y), rgba(255,255,255,0.42), rgba(255,255,255,0.10) 26%, rgba(255,255,255,0) 58%)`
   - `mix-blend-mode: screen; opacity: var(--glass-o);`
   - Register `--glass-x` and `--glass-y` with `@property` as `<percentage>` so highlight coordinates can transition in CSS.

Hard Constraints:
- Never conflate the two degradation tiers:
  1) `prefers-reduced-motion: reduce`: preserve the glass material, specular rim, and static highlight; only freeze animated flow/highlight motion.
  2) Low-end / power-saving mode class (e.g., `.is-lite`): set `backdrop-filter: none` and switch the background to high-opacity solid `rgba(16, 21, 29, 0.94)`.
- `::before` and `::after` must set `pointer-events: none`, and the container must set `isolation: isolate`.
- If an SVG edge-refraction filter is layered on later, re-declare the full chain in the same `backdrop-filter`: `blur(6px) contrast(1.12) brightness(1.04) saturate(178%)`.

Acceptance Criteria:
- Under static no-JS rendering, a continuous `1.5px` upper-left specular rim traces the rounded corners while the interior cleanly transmits underlying colors with no milky haze.
- Rounded specular rim masking hollows cleanly (never turns solid white) in both Safari and Chrome.
- Buttons inside the glass remain clickable without being blocked by pseudo-elements.
- Toggling `prefers-reduced-motion` keeps the glass intact with no disappearing or flicker; toggling lite mode switches to a solid backdrop with crisp, readable foreground text.

## Do NOT Do

- Do NOT raise `blur` to `20px–30px` — excessive blur turns glass into a gray slab and hides edge bending when refraction is layered on.
- Do NOT simulate the specular rim with `border` — it breaks at rounded corners and cannot express a continuous directional light source.
- Do NOT strip `backdrop-filter` under `prefers-reduced-motion` — static surface material is not animation, and removing it breaks legibility and hierarchy.
