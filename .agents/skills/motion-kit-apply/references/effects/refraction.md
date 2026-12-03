---
id: refraction
name: Liquid Glass Edge Refraction
layer: glass
nature: Material
platform: both
source: Original analytical bevel geometry + Snell's Law optical refraction (IOR 1.52) + shared SVG filter pool
---

# Liquid Glass Edge Refraction (refraction)

## Framework-Agnostic Implementation Spec

Core Principle:
Build Liquid Glass Edge Refraction without WebGL, using only CSS + an SVG filter driven by analytical rounded-bevel geometry and Snell's Law optical physics (crown glass IOR 1.52). A precomputed PNG displacement map instructs the browser how far and in which direction to shift background pixels along the glass rim; attached to `backdrop-filter`, it bends background details at the edge to create authentic optical glass thickness.

Implementation:
1. Generate displacement map (offscreen `canvas`, one-time, never inside `rAF`):
   - Read dimensions via `getBoundingClientRect()` and corner radius from computed `border-top-left-radius`.
   - For each sample point `(px, py)` relative to element center, compute exact analytical inward depth `depth` and unit outward normal `(nx, ny)` (zero finite differences):
     - Let `bx = halfW - r`, `by = halfH - r`, `ax = |px|`, `ay = |py|`.
     - Corner arc sector (`ax > bx && ay > by`): `cx = ax - bx`, `cy = ay - by`, `dist = hypot(cx, cy)`, `depth = r - dist`, `nx = sign(px) * cx / dist`, `ny = sign(py) * cy / dist`.
     - Straight-edge sector: `dxWall = halfW - ax`, `dyWall = halfH - ay`, `depth = min(dxWall, dyWall)`, normal points along the closer wall (45-degree unit diagonal when equidistant).
   - Band width `reach = min(halfW, halfH) * 0.42`, normalized inward distance `u = depth / reach` (`u >= 1` flat interior has zero shift).
   - Compute Snell's Law deflection on a C1-smooth convex bevel (`ior = 1.52`, `curvature = 0.92`): `sinI = 0.92 * clamp(1 - max(0, u), 0, 1)^1.5`, `cosI = sqrt(1 - sinI^2)`, `sinT = sinI / ior`, `cosT = sqrt(1 - sinT^2)`, `deflection = (sinI*cosT - cosI*sinT) / (cosI*cosT + sinI*sinT)`. Normalize against the crown-glass rim peak to `amp = reach * 0.34`, then project inward: `dx = -nx * mag`, `dy = -ny * mag`.
   - Find global max displacement `max` across the map and encode RGBA: `R = (dx / max + 0.5) * 255`, `G = (dy / max + 0.5) * 255` (`128` = zero shift), `B = 0`, `A = 255`.
   - Downsampling is allowed (cap longest edge near `168` cells), but `dx`/`dy` must be computed in CSS `px`, not sample grid units, or downsampling weakens refraction.
   - Export `canvas.toDataURL()` and release the canvas.
2. Build SVG filter (shared global `<defs>` pool):
   - `<svg id="defs" width="0" height="0" aria-hidden="true"><defs/></svg>`
   - `<filter id="f0" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB" x="0" y="0" width="{W}" height="{H}">` containing `<feImage href="{dataURL}" width="{W}" height="{H}" preserveAspectRatio="none" result="map"/>` and `<feDisplacementMap in="SourceGraphic" in2="map" scale="{max}" xChannelSelector="R" yChannelSelector="G"/>`.
   - Pool key: `` `${round(W)}x${round(H)}r${round(r)}s${strength}f${feather}i${ior}` ``—only identical geometry and parameters share a filter. Set `feImage` `href` using `setAttributeNS` (`xlink` namespace).
3. Attach filter:
   - `el.style.setProperty('--glass-url', 'url(#f0)')`; `el.classList.add('is-refract')`.
   - CSS (overrides rather than appends, so re-declare blur): `.is-refract { backdrop-filter: var(--glass-url) blur(6px) contrast(1.12) brightness(1.04) saturate(1.78); }`.
4. Capability gate & degradation:
   - Gate on `CSS.supports('backdrop-filter', 'url(#f0) blur(1px)')`; if false, return silently without adding classes or variables so CSS falls back to plain blur.
   - Recompute via `ResizeObserver` when dimensions change by `>= 2px`, batched into one animation frame.
   - Low-end / power-saving mode: `backdrop-filter: none` + solid opaque fill (`feDisplacementMap` resamples per pixel and is expensive when stacked on `backdrop-filter`).

Hard Constraints:
- All three `<filter>` attributes must be set explicitly: `filterUnits="userSpaceOnUse"`, `colorInterpolationFilters="sRGB"`, and explicit `x`/`y`/`width`/`height`—omitting any one causes Chrome to output a solid gray block with no error.
- `blur` must be `<= 8px`; stronger blur washes out the edge bending produced by refraction.
- Displacement direction must always point inward; outward displacement looks like bulging/pushing rather than refraction.
- Do not remove refraction under `prefers-reduced-motion: reduce`—it is a static surface map, not an animation.

Acceptance Criteria:
- On a `340x150` panel with `26px` radius, background patterns within `30px` of the edge visibly compress/shift while the center stays undistorted.
- Two panels of identical dimensions share `1` filter; different dimensions produce `2` filters.
- Shrinking width from `340` to `200` regenerates the map so refraction hugs the new edge rather than stretching the old map.
- Manual visual check: place the glass over vertical stripes or fine text to verify edge bending; over a solid-color background, seeing no refraction is normal because there is no detail to bend.
- Browsers lacking `backdrop-filter: url()` support throw no errors, show no gray blocks, and fall back to plain blur.

## Do NOT Do

- Do NOT mistake the lack of visible refraction over a flat solid-color background for a broken filter — verify over vertical stripes or fine text, since uniform backgrounds have nothing to bend.
- Do NOT add `will-change: backdrop-filter` — it has virtually no benefit here and can actually drop frames.
- Do NOT redraw the displacement map inside `rAF` every frame — it depends purely on geometry, not time.
- Do NOT fake edge bending with `feGaussianBlur` — that produces blur, not refraction.
- Do NOT set refraction to `none` under `prefers-reduced-motion` — doing so makes the glass look noticeably flatter.
