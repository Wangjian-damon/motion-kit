---
id: state-button
name: Zero-Jitter Multi-State Button
layer: motion
nature: Feedback
platform: both
source: Family App / Linear submit button (grid-area 1/1 + 400ms min loading)
---

# Zero-Jitter Multi-State Button (state-button)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-animation-library four-state submit button (`idle → loading → success / error → idle`). Stack all four state labels inside the same CSS Grid cell (`grid-area: 1 / 1`) to naturally lock the widest width, while a pure state machine prevents duplicate submissions and guarantees at least `400ms` in `loading` to prevent flicker.

Implementation:
1. Pure state machine `nextButtonState(state, event)`:
   - `submit`: transitions only `idle / error → loading` (clicks during `loading` or `success` are ignored to prevent double submit; clicking in `error` immediately retries).
   - `resolve`: only `loading → success`; `reject`: only `loading → error`; `reset`: only `success / error → idle`.
   - `loadingRemaining(startedAt, now, min = 400) = Math.max(0, min - (now - startedAt))`.
2. Zero-jitter layout CSS:
   - Button container: `display: inline-grid; place-items: center; overflow: hidden;`.
   - All four state nodes `[data-for="idle|loading|success|error"]`: `grid-area: 1 / 1; white-space: nowrap; pointer-events: none;`.
   - Inactive states: `opacity: 0; transform: translate3d(0, 0.7em, 0); filter: blur(2px); transition: 240ms cubic-bezier(0.22,1,0.36,1);`.
   - Active state (matching container `data-state`): `opacity: 1; transform: none; filter: none;`.
   - Exiting previous state gets `.is-leaving`: `transform: translate3d(0, -0.7em, 0); transition-duration: 160ms` (exits faster than entrance so two labels never smear together).
   - Error state gets `.is-shaking`: `360ms` damped horizontal shake (`0/100%: 0, 20%: -4px, 40%: 4px, 60%: -3px, 80%: 2px`) using the standalone CSS `translate` property rather than `transform`.
3. Interaction & accessibility:
   - On click, drive state to `loading`, record `t0 = performance.now()`, `await` async `action()`, then wait `loadingRemaining(t0, performance.now(), 400)` before entering `success` or `error`.
   - Auto-reset to `idle` after `1600ms` on `success` or `2400ms` on `error`. Set `aria-disabled="true"` during `loading` / `success` (avoid native `disabled` so keyboard focus is preserved), set `aria-busy="true"` during `loading`, and set `aria-hidden="true"` on non-active state labels.

Hard Constraints:
- Never animate `width` or measure text widths in JS during state switches—sharing one Grid cell eliminates width jitter naturally.
- Never lock loading state with the native `disabled` attribute (it drops keyboard focus); use `aria-disabled` plus state-machine gating.
- Before replaying `.is-shaking` on consecutive errors, remove `.is-shaking` and force a reflow first.
- Under `prefers-reduced-motion: reduce`, remove translation, blur, and shake, and change the spinner rotation into a `1.2s` opacity pulse.

Acceptance Criteria:
- Across all four state transitions, button width stays pixel-identical (`getBoundingClientRect().width` delta equals `0`).
- When the API resolves in under `30ms`, `loading` still holds cleanly for the full `400ms` before transitioning to `success` with zero single-frame flash.
- Spam-clicking during `loading` or `success` executes `action` only once; clicking in `error` immediately triggers a fresh `loading` retry.
- Focusing via `Tab` and submitting with `Enter` preserves focus throughout the entire lifecycle.

## Do NOT Do

- Do NOT use `v-if` or conditional rendering to unmount old labels — removing the node kills the exit transition and causes button width to jump between label lengths.
- Do NOT write `transform: translateX()` for the shake animation — it overwrites press `scale()`.
- Do NOT skip loading or flash a single-frame spinner when the API returns instantly — either stay out of loading or hold it for the full `400ms`.
