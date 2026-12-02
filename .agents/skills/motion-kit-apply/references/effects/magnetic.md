---
id: magnetic
name: Magnetic Pull Button
layer: motion
nature: Weight
platform: web
source: Award-winning portfolio CTAs (90px proximity field + damped magnetic offset)
---

# Magnetic Pull Button (magnetic)

## Framework-Agnostic Implementation Spec

Core Principle:
Build a zero-library desktop Magnetic Pull Button. Monitors whether the pointer enters `radius` (`halfWidth + 90px`) from the button center; when inside, computes `target = clamp(delta * 0.35, -14, 14)px` and interpolates via a `rAF` lerp (`0.18` per frame) into `--mag-x` / `--mag-y`, stopping the loop once settled within `0.05px`.

Implementation:
1. Capability gate:
   - If `prefers-reduced-motion: reduce` or `matchMedia('(hover: none), (pointer: coarse)')` matches, do not register listeners.
2. Detection & interpolation (`strength = 0.35`, `radius = 90`, `max = 14`):
   - Listen to `window` `pointermove` (`passive: true`): compute button center `(cx, cy)`, pointer delta `(dx, dy)`, and Euclidean distance `dist = Math.hypot(dx, dy)`. If `dist > rect.width / 2 + radius`, set `target = { x: 0, y: 0 }`; otherwise `target = { x: clamp(dx * 0.35, -14, 14), y: clamp(dy * 0.35, -14, 14) }`.
   - `rAF` loop: `cur.x += (target.x - cur.x) * 0.18` (and same for `cur.y`); write `--mag-x` / `--mag-y` in `px`. Schedule the next frame only while `|target.x - cur.x| > 0.05 || |target.y - cur.y| > 0.05`; otherwise stop.
3. CSS:
   - Button applies `transform: translate3d(var(--mag-x, 0px), var(--mag-y, 0px), 0);`.

Hard Constraints:
- Displacement must be hard-clamped within `±14px` so the button never escapes its original hit target.
- JS must write only CSS variables without overwriting `transform` directly, and `rAF` must stop completely once settled back at rest.
- Must be disabled on touch devices and under `prefers-reduced-motion: reduce`.

Acceptance Criteria:
- When the pointer enters within `90px` outside the button, the button gently pulls toward the pointer with a maximum offset of `14px`.
- When the pointer leaves, the button smoothly springs back to `(0, 0)` and halts `rAF`.
- On unmount, the `window` `pointermove` listener is completely removed.

## Do NOT Do

- Do NOT set max offset above `30px` — users end up chasing a button they cannot click.
- Do NOT attach magnetic pull to an entire row of ordinary list buttons — restrict it to 1–3 primary actions per screen.
- Do NOT leave `rAF` spinning idly when the page is stationary.
