---
id: tooltip-group
name: Warmup Tooltip Group
layer: motion
nature: Feedback
platform: web
source: Radix Tooltip / Base UI / Rauno (400ms cold delay + 300ms instant warmup)
---

# Warmup Tooltip Group (tooltip-group)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-dependency warmup tooltip group (Warmup Tooltip Group). Trigger buttons in the same group share a single floating tooltip bubble and a `lastCloseAt` timestamp: a cold hover waits `400ms` to prevent accidental flashes, while sliding onto any sibling button within the `300ms` warmup window switches text and position in `0ms` and automatically clamps inside container bounds.

Implementation:
1. Pure function `tooltipDelay(lastCloseAt, now, { openDelay = 400, warmup = 300 })`:
   - Return `openDelay` if `lastCloseAt` is invalid or `< 0`;
   - Compute `elapsed = now - lastCloseAt` and return `0` if `0 <= elapsed <= warmup`, otherwise `openDelay`.
2. Shared bubble controller:
   - Create one shared `role="tooltip"` overlay (`pointer-events: none`) inside the group container, positioning strictly via CSS variables `--tip-x` and `--tip-y` with `transform: translate3d(var(--tip-x), var(--tip-y), 0)`.
   - Coordinate math: center horizontally over the trigger button while clamping within `[4, containerWidth - tipWidth - 4]` to avoid left/right clipping; place vertically above the button with `gap = 8px`.
   - Bind `pointerenter` / `focus` to `show(btn)`: call `clearTimeout` first; if already open or `tooltipDelay(...) === 0`, update content and coordinates immediately; otherwise delay `400ms`.
   - Bind `pointerleave` / `blur` / `keydown(Escape)` to `hide()`: call `clearTimeout` immediately; if currently open, record `lastCloseAt = performance.now()` and hide.
3. CSS transition & fallback:
   - Closed state: `opacity: 0`, shifted `4px` downward with `scale(0.95)`; open state: `opacity: 1`, `scale(1)` (`150–180ms ease-out`).
   - Under `prefers-reduced-motion: reduce`, compress transition duration to `1ms` while keeping warmup timing and full tooltip content intact.

Hard Constraints:
- Must call `clearTimeout` immediately on pointer leave to prevent delayed ghost tooltips after the cursor sweeps away.
- Tooltip overlay must set `pointer-events: none`, and must support keyboard `focus`/`blur` plus `Escape` dismissal.
- Never maintain isolated, non-communicating delay timers per button.

Acceptance Criteria:
- First hover on any button reveals the tooltip smoothly after `400ms`; sweeping quickly across buttons triggers zero ghost flashes.
- Moving from an open tooltip to a sibling button switches text and position instantly in `0ms`, and edge buttons stay unclipped inside the container.
- `Tab`-focusing a button shows the tooltip, pressing `Escape` dismisses it immediately, and unmounting cleans up all timers and event listeners.

## Do NOT Do

- Do NOT set all tooltip delays to `0ms` — sweeping a pointer past a toolbar floods the screen with noisy flashing boxes.
- Do NOT give each button an isolated `400ms` delay — scanning across a row of icons feels maddeningly sluggish.
- Do NOT forget `pointer-events: none` — if the tooltip intercepts the pointer, it will trigger endless hover flicker.
