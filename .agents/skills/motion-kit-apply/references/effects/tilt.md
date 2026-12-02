---
id: tilt
name: 3D Card Tilt & Glare
layer: motion
nature: Material
platform: web
source: Apple TV / Stripe interactive tilt (auto-settling rAF + touch guard)
---

# 3D Card Tilt & Glare (tilt)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-animation-library desktop 3D tilt and specular glare card. Normalize pointer coordinates to `[-1, 1]`, interpolate via `rAF` lerp (`0.22`/frame) into CSS variables `--tilt-x`, `--tilt-y`, `--glare-x`, and `--glare-y`, let CSS compose `perspective` + `rotateX/Y` + `scale`, and halt the loop once settled.

Implementation:
1. Capability gate: if `prefers-reduced-motion: reduce` or `matchMedia('(hover: none), (pointer: coarse)')` matches, register neither pointer listeners nor `rAF`.
2. Pointer mapping (`max = 10deg`, `scale = 1.02`):
   - `pointermove`: `px = clamp((clientX - rect.left) / rect.width, 0, 1)`, same for `py`; targets `tx = px * 2 - 1`, `ty = py * 2 - 1`; glare coordinates `--glare-x = px * 100%`, `--glare-y = py * 100%`, `--glare-o = 1`.
   - `pointerleave` / `pointercancel`: `active = false`, `tx = 0`, `ty = 0`, `--tilt-scale = 1`, `--glare-o = 0`.
3. Settle-and-stop `rAF` loop:
   - Each frame: `cx += (tx - cx) * 0.22`, `cy += (ty - cy) * 0.22`;
   - Write `--tilt-x = (-cy * max)deg`, `--tilt-y = (cx * max)deg` (note `rotateX` uses `-cy` to match physical press-in direction);
   - Schedule next frame only while `active || |tx - cx| > 0.001 || |ty - cy| > 0.001`; otherwise clear `raf` and stop.
4. CSS composition:
   - Container: `transform: perspective(900px) rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg)) scale(var(--tilt-scale, 1));`.
   - Glare layer `::after`: `pointer-events: none; background: radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255,255,255,0.22), transparent 60%); opacity: var(--glare-o, 0);`.

Hard Constraints:
- JS must never overwrite `el.style.transform` directly; write CSS custom properties only.
- Must implement settle-and-stop so `rAF` callbacks drop to zero after the pointer leaves and the card returns to rest.
- Must skip automatically on touch devices and under reduced motion without leaving a tilted state.

Acceptance Criteria:
- Moving the pointer toward the top-left corner dips that corner inward and places the specular glare there; on exit, the card settles smoothly back flat within `~300ms` and stops `rAF`.
- Text and buttons inside the card remain clickable without being blocked by the glare pseudo-element.
- Tapping the card under touch emulation leaves zero residual tilt.

## Do NOT Do

- Do NOT set the max tilt angle above `15deg` — card typography will visibly distort and blur.
- Do NOT assign angles directly inside `pointermove` without interpolation — tiny cursor jitters or exits will snap abruptly.
- Do NOT leave `rAF` spinning at 60fps on an idle page.
