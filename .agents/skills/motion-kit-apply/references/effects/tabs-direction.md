---
id: tabs-direction
name: Direction-Aware Tabs
layer: motion
nature: Direction
platform: both
source: iOS segmented views / Rauno directional tabs (+/-14px delta shift + static mount)
---

# Direction-Aware Tabs (tabs-direction)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement direction-aware tab panels (Direction-Aware Tabs) with zero animation runtime: compute the sign (`+1` or `-1`) from `nextIndex - prevIndex` via a pure helper into `--tab-dir`, subtly translate incoming panels by `±14px` over `220ms ease-out`, skip animation on initial mount, and support full WAI-ARIA keyboard navigation.

Implementation:
1. Pure helpers:
   - `tabDirection(prevIndex, nextIndex)`: returns `1` if `nextIndex > prevIndex`, `-1` if `nextIndex < prevIndex`, `0` otherwise.
   - `nextTabIndex(current, count, key)`: handles `ArrowRight` (wrap +1), `ArrowLeft` (wrap -1), `Home` (`0`), and `End` (`count - 1`).
2. Compositor CSS:
   - Inactive/entering panel: `opacity: 0; transform: translate3d(calc(var(--tab-dir, 1) * 14px), 0, 0); transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 220ms cubic-bezier(0.22, 1, 0.36, 1);`
   - Active panel: `opacity: 1; transform: translate3d(0, 0, 0);`
   - Initial mount guard (`.is-static`): `transition: none;` so page load never slides panels sideways.
3. Accessibility:
   - Tabs use `role="tab"`, `aria-selected`, and roving `tabindex` (`0` on active, `-1` on others); panels use `role="tabpanel"` and `hidden`.

Hard Constraints:
- Never slide panels across 100% container width (causes visual fatigue during rapid switching).
- Never animate panels on initial page mount.
- Under `prefers-reduced-motion: reduce`, remove `±14px` translation and compress transitions to `1ms`.

Acceptance Criteria:
- Switching from tab 0 to tab 2 enters from `+14px`; switching back from tab 2 to tab 0 enters from `-14px`.
- `ArrowLeft`/`ArrowRight`/`Home`/`End` switch tabs and move focus cleanly.

## Do NOT Do

- Do NOT hardcode a single entrance direction (`translateX(20px)`) — moving backward to a previous tab feels backwards.
- Do NOT exceed `250ms` for tab panel entrances — tab switching is a high-frequency interaction.
