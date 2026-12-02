---
id: bar-3d
name: 3D Isometric Data Bars
layer: 3d
nature: Rhythm
platform: both
source: True 3D isometric bar chart (3-face preserve-3d prism + single height variable)
---

# 3D Isometric Data Bars (bar-3d)

## Framework-Agnostic Implementation Spec

Implement a zero-chart-library true 3D isometric data bar chart (CSS Preserve-3D Isometric Bar Chart).

Core Principle: Set the stage to an isometric angle rotateX(-24deg) rotateY(-28deg), assemble each bar from three preserve-3d planes (front, right, top) sharing a single height variable into a rigid 3D column, raise bars on initial load with a staggered entrance capped at 280ms, and clear delays on data updates for immediate in-place transitions.

Implementation:
1. Pure function bar3dHeight(value, max = 100, maxPx = 110):
   - Return 0 if value or max is non-finite, or max <= 0, or maxPx <= 0;
   - Otherwise clamp ratio = clamp(value / max, 0, 1) and return Math.round(ratio * maxPx).
2. True 3D three-face rigid assembly in CSS (width variable --col-w: 22px, height variable --col-h):
   - Stage container: display: flex; align-items: flex-end; justify-content: center; gap: 16px; transform-style: preserve-3d; transform: rotateX(-24deg) rotateY(-28deg);
   - Individual bar: position: relative; width: var(--col-w); height: var(--col-h, 8px); transform-style: preserve-3d; transition: height 560ms cubic-bezier(0.22, 1, 0.36, 1); transition-delay: var(--col-d, 0ms);
   - Front face (primary bright gradient): position: absolute; inset: 0; transform: translateZ(calc(var(--col-w) / 2));
   - Right face (one shade darker for 3D lighting): position: absolute; top: 0; bottom: 0; right: 0; width: var(--col-w); transform-origin: right center; transform: translateZ(calc(var(--col-w) / 2)) rotateY(90deg);
   - Top face (brightest highlight): position: absolute; left: 0; right: 0; top: 0; height: var(--col-w); transform-origin: top center; transform: translateZ(calc(var(--col-w) / 2)) rotateX(90deg);
   - Value label: position: absolute; left: 50%; top: -20px; transform: translateX(-50%) rotateY(28deg) rotateX(24deg); font-variant-numeric: tabular-nums;
3. Pacing and update control:
   - On initial mount, set each bar's delay to Math.min(280, i * 55)ms and write target --col-h on the next rAF to trigger the staggered rise.
   - Expose update(nextValues, nextMax): reset --col-d to 0ms and immediately update --col-h and label text for zero-delay in-place height changes.
4. Reduced motion:
   - Under prefers-reduced-motion: reduce, set stage transform: none, hide right and top faces, set front face transform: none, remove counter-rotation on value labels, and compress transition to 1ms / 0ms delay to present a crisp 2D bar chart.

Hard Constraints:
- Must establish 3D volume with three faces of descending brightness (top > front > right); painting all three faces the same color is forbidden.
- Subsequent data updates must reset stagger delay to 0ms, and all value labels must use tabular-nums and counter-rotation to stay upright.
- Never import external charting or 3D libraries such as ECharts or Three.js.

Acceptance Criteria:
- Multiple 3D cubic bars close seamlessly across all three faces under the isometric view, rise sequentially like a wave on initial load, and display crisp upright numeric labels at the top.
- Calling update() immediately transitions bars smoothly in place without face separation or horizontal label jitter.
- Enabling reduced motion degrades cleanly to a neat 2D bar chart with all proportions and values fully legible.

## Do NOT Do

- Do NOT paint the top, front, and right faces the exact same solid color — without tonal lighting steps, 3D depth vanishes instantly.
- Do NOT keep the initial-load stagger `transition-delay` during subsequent data updates — users shouldn't wait hundreds of milliseconds after clicking refresh.
- Do NOT hide the entire chart under `prefers-reduced-motion` — simply flatten the 3D geometry back into a clean 2D bar chart.
