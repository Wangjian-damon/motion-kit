---
id: glitch
name: Cyber Glitch Typography
layer: fun
nature: Rhythm
platform: both
source: Cyberpunk signal glitch (pure CSS dual-channel clip-path + steps(1) bursts)
---

# Cyber Glitch Typography (glitch)

## Framework-Agnostic Implementation Spec

Core Principle:
Build pure CSS (zero JS) Cyber Glitch Typography. The primary text remains static and legible while `::before` and `::after` read `attr(data-text)` to overlay cyan and magenta clipped slices, staying silent for the first `86%` of a `3.4s` cycle via `steps(1)` and bursting into 3 frames of horizontal offset only in the final `14%`.

Implementation:
1. HTML: `<span class="glitch" data-text="CYBER GLITCH">CYBER GLITCH</span>`
2. CSS structure:
   - `.glitch { position: relative; display: inline-block; }`
   - `.glitch::before, .glitch::after { content: attr(data-text); position: absolute; inset: 0; pointer-events: none; opacity: 0; }`
   - `.glitch::before { color: #00f0ff; animation: glitch-a 3.4s steps(1) infinite; }`
   - `.glitch::after { color: #ff2e93; animation: glitch-b 3.4s steps(1) infinite; }`
3. Sparse burst keyframes: keep `opacity: 0` across `0%–86%`; at `88%`, `92%`, and `96%` apply distinct `inset` clip slices and `±3px` `translate3d` offsets; reset to zero at `100%`.
4. Reduced-motion fallback: `@media (prefers-reduced-motion: reduce) { .glitch::before, .glitch::after { display: none; animation: none; } }`.

Hard Constraints:
- Must use discrete `steps(1)` frame stepping; never use smooth `ease` or `linear` sliding.
- More than `80%` of each cycle must remain completely static and legible; continuous shaking is forbidden.
- Never duplicate three real text nodes in the DOM (breaks screen readers and copy-paste).
- Under `prefers-reduced-motion: reduce`, pseudo-elements must be completely disabled and hidden.

Acceptance Criteria:
- Most of the time the heading is sharp and still; every `~3.4s` near the end of the cycle it flashes 2–3 frames of cyan/magenta slice offsets and immediately snaps back.
- Selecting and copying the heading text copies only a single clean string.
- With reduced motion enabled, the heading is completely static with zero colored ghosting.

## Do NOT Do

- Do NOT use `ease` or `linear` for glitch offsets — that creates drifting ghost shadows rather than digital glitching.
- Do NOT run the glitch 100% of the time without pauses — users will close the page within two seconds.
- Do NOT introduce JS timers or Canvas for glitch typography.
