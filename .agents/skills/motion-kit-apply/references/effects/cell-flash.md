---
id: cell-flash
name: Live Table Cell Flash
layer: motion
nature: Feedback
platform: both
source: Bloomberg / TradingView live quotes (80ms flash + 650ms decay + tabular-nums)
---

# Live Table Cell Flash (cell-flash)

## Framework-Agnostic Implementation Spec

Implement a real-time data table cell delta flash animation (zero dependencies, background-color pulse + tabular numerals only).

Core Principle: Compare old and new values in a pure function to classify up/down/same, triggering a "80ms fast-flash -> 650ms slow-fade" background-color keyframe only on changed cells, paired with tabular-nums to guarantee zero column jitter.

Implementation:
1. Pure function valueDelta(prev, next, eps = 0):
   - Return 'same' if prev or next is non-finite.
   - Return 'same' if Math.abs(next - prev) <= eps.
   - Otherwise return next > prev ? 'up' : 'down'.
2. CSS styling:
   - Cell .data-cell: font-variant-numeric: tabular-nums; border-radius: 6px;
   - Keyframes (asymmetric fast-rise, slow-fade curve, 730ms total):
     @keyframes cell-up   { 0% { background-color: transparent; } 12% { background-color: rgba(74, 222, 128, 0.28); } 100% { background-color: transparent; } }
     @keyframes cell-down { 0% { background-color: transparent; } 12% { background-color: rgba(248, 113, 113, 0.28); } 100% { background-color: transparent; } }
   - .data-cell.is-up { animation: cell-up 730ms cubic-bezier(0.22, 1, 0.36, 1); }
   - .data-cell.is-down { animation: cell-down 730ms cubic-bezier(0.22, 1, 0.36, 1); }
3. Trigger logic flashCell(el, dir):
   - Trigger only when a prior value exists and dir is 'up' or 'down' (never flash on initial render).
   - First call el.classList.remove('is-up', 'is-down'), force reflow with void el.offsetWidth, then add the corresponding class so consecutive increases reliably replay.

Hard Constraints:
- All updating numeric cells must set font-variant-numeric: tabular-nums to prevent column width jumping.
- Never modify transform, scale, font-weight, or padding during the pulse (breaks table alignment or triggers reflow).
- Color must not be the sole indicator of up/down; pair with +/- or ↑/↓ text markers.
- Under prefers-reduced-motion: reduce, compress animation duration to 120ms to avoid large-area prolonged flashing.

Acceptance Criteria:
- When a value changes from 120 to 135, the cell flashes green within 90ms and fades smoothly back to transparent over ~730ms; unchanged cells remain completely still.
- Two consecutive increases within 500ms both replay the pulse reliably without dropping the second flash.
- Unchanged values, NaN, and initial page load produce no flash.
- Changing a value from 111.11 to 888.88 results in 0px shift of the decimal point and right edge.

## Do NOT Do

- Do NOT add a `scale(1.06)` bounce to updating cells — three cells popping simultaneously in a table looks cheap and breaks alignment.
- Do NOT forget `tabular-nums` — proportional digits make the entire column shake horizontally on every update.
- Do NOT flash the entire table green on initial data load — only incremental deltas deserve a pulse.
