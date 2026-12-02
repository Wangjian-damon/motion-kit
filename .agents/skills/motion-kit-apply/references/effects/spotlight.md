---
id: spotlight
name: Pointer Spotlight & Border Glow
layer: motion
nature: Material
platform: web
source: Linear / Stripe spotlight cards (transform-free radial glow + border light)
---

# Pointer Spotlight & Border Glow (spotlight)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-animation-library pointer-tracking spotlight card in Linear / Magic UI style (supporting both full-surface glow and 1px border-glow variants). Without touching `transform`, drive a `::before` radial gradient by writing `--spot-x`, `--spot-y`, and `--spot-o` via dual `rAF` lerps (position `0.18`, opacity `0.16`), stopping the loop as soon as opacity fades back to zero.

Implementation:
1. Capability gate: if `prefers-reduced-motion: reduce` or `matchMedia('(hover: none), (pointer: coarse)')` matches, set `--spot-o: 0` and return immediately without attaching listeners.
2. Pointer tracking & dual lerp loop:
   - `pointermove`: read `getBoundingClientRect()` (return early if width or height is `0`), compute percentage targets `tx` / `ty`, set `to = 0.85`, `hovering = true`, and wake `rAF`.
   - `pointerleave` / `pointercancel`: set `hovering = false`, `to = 0`, and wake `rAF`.
   - Loop: `cx += (tx - cx) * 0.18`; `cy += (ty - cy) * 0.18`; `o += (to - o) * 0.16`; write `--spot-x/y/o`; continue requesting frames only while `hovering || o > 0.002`, otherwise write `--spot-o: 0` and stop.
3. CSS rendering:
   - Card: `position: relative; overflow: hidden;`.
   - `::before`: `content: ''; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; opacity: var(--spot-o, 0); background: radial-gradient(320px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgba(184,255,61,0.16), transparent 70%);`.
   - Border-glow variant (illuminates only the 1px rim): `padding: 1px` + dual masks (`content-box, border-box`) + `-webkit-mask-composite: xor; mask-composite: exclude;`.

Hard Constraints:
- Never modify `transform`—guaranteeing clean composition with press, entrance, and 3D tilt effects.
- Must stop `rAF` completely once the glow fades to zero; never leave `rAF` spinning idle.
- Pseudo-element must set `pointer-events: none`.
- Automatically disable the spotlight on touch devices and under reduced motion.

Acceptance Criteria:
- Moving the cursor across the card yields a smoothly trailing soft glow that fades out gracefully on exit and halts `rAF`.
- The border-glow variant illuminates only the 1px outer ring in both Chrome and Safari without washing out the card interior.
- Links and buttons inside the card remain fully clickable with zero interception.

## Do NOT Do

- Do NOT mutate the `background` string directly inside `pointermove` — it triggers style re-parsing with zero damping; only write the 3 CSS custom properties.
- Do NOT enable this on touch devices — it leaves a stale bright spot stuck at the last tap point.
- Do NOT forget Safari's `-webkit-mask-composite: xor` (omitting it on the border-glow variant turns the entire card white).
