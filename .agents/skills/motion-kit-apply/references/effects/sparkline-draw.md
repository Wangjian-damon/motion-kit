---
id: sparkline-draw
name: SVG Sparkline Draw-In
layer: motion
nature: Rhythm
platform: both
source: Stripe / Vercel KPI sparklines (zero chart library + 520ms stroke reveal)
---

# SVG Sparkline Draw-In (sparkline-draw)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-charting-library SVG sparkline draw-in animation (SVG Sparkline Draw). A pure function normalizes a numeric array into SVG polyline and closed area paths, reads the real `path.getTotalLength()` into a CSS variable, and animates growth across three beats (`stroke-dashoffset` line draw → area fade-in → endpoint pop).

Implementation:
1. Pure function `sparklineGeometry(values, { width = 120, height = 36, pad = 4 })`:
   - Filter out non-finite numbers; return empty paths if empty.
   - Compute `min` / `max` / `span = max - min`; `innerW = width - pad * 2`, `innerH = height - pad * 2`.
   - Per point: `x = n === 1 ? width / 2 : pad + (i / (n - 1)) * innerW`; `y = span === 0 ? height / 2 : pad + (1 - (v - min) / span) * innerH` (flat data draws a centered horizontal line with zero division-by-zero).
   - `linePath = "M x0 y0 L x1 y1 ..."`; `areaPath = linePath + " L xLast (height-pad) L x0 (height-pad) Z"`; `trend` compares last vs first value (`'up' | 'down' | 'same'`).
2. SVG rendering (each instance must use a unique `linearGradient` `id`):
   - Gradient fill from `currentColor` at 26% opacity to 0%;
   - Polyline: `fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"`;
   - Endpoint: `<circle cx={last.x} cy={last.y} r="2.6" fill="currentColor" />`;
   - Immediately after mount, measure `len = Math.ceil(line.getTotalLength())` and write `--spark-len` on the container.
3. Three-beat CSS transitions (triggered by adding `.is-in` on viewport entry):
   - Line: `stroke-dasharray: var(--spark-len); stroke-dashoffset: var(--spark-len) → 0` (`520ms cubic-bezier(0.22,1,0.36,1)`).
   - Area: `opacity: 0 → 1` (`380ms ease-out`, `120ms` delay).
   - Endpoint: `opacity: 0, scale(0.4) → opacity: 1, scale(1)` (`240ms cubic-bezier(0.34,1.56,0.64,1)`, `380ms` delay, with `transform-box: fill-box; transform-origin: center`).

Hard Constraints:
- Must write exact path length via `path.getTotalLength()`; never hardcode `500` or `1000`.
- Flat data (e.g., `[5, 5, 5, 5]`) and single-point arrays must never produce `NaN`.
- Every sparkline's SVG `linearGradient` `id` must be globally unique so deleting a row in a multi-row table never destroys gradients used by remaining rows.
- Under `prefers-reduced-motion: reduce`, compress all three beat durations to `1ms` with `0ms` delay to display the complete chart immediately.

Acceptance Criteria:
- The line draws smoothly from far left to far right within `520ms` with no mid-path stalls or end-bursts; the gradient area fades in smoothly and the endpoint dot pops into place right as the stroke tip arrives.
- Passing `[10, 10, 10, 10]` renders a centered horizontal line with no `NaN`; rising/falling arrays automatically switch trend colors.
- Rendering 10 sparkline rows in a table and deleting row 1 leaves the gradient fills on all remaining 9 rows intact.

## Do NOT Do

- Do NOT pull in ECharts / Chart.js / Recharts just for a 120×36 table sparkline.
- Do NOT hardcode `stroke-dasharray` to an arbitrary large number — it causes an empty pause at the start and an instant snap at the end.
- Do NOT forget `transform-box: fill-box` — an SVG `<circle>` defaults its transform origin to the entire SVG's `(0,0)`, causing the dot to fly in from the top-left corner.
