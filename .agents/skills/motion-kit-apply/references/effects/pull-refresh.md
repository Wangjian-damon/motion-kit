---
id: pull-refresh
name: Pull-to-Refresh with Damping
layer: mobile
nature: Weight
platform: touch
source: iOS UIRefreshControl (progressive drag resistance + async promise hold)
---

# Pull-to-Refresh with Damping (pull-refresh)

## Framework-Agnostic Implementation Spec

Core Principle:
Build mobile Pull-to-Refresh using Touch Events + a single CSS custom property with zero dependencies. Finger travel is passed through exponential damping and written to `--ptr-y`, which directly drives indicator height—trigger detection evaluates the damped distance rather than raw finger travel.

Implementation:
1. Indicator setup & arming:
   - Create the indicator element in JS and prepend it as the first child of the scroll container (no boilerplate DOM required from callers).
   - Arm pulling (`pulling = true`) only when container `scrollTop <= 0` and not currently refreshing.
2. Damping & threshold:
   - On `touchmove`, compute finger displacement `d = clientY - startY` (treat `d <= 0` as `0`) and apply exponential damping: `damped = max * (1 - Math.exp(-d / max))` with `max = 72`. Write `damped` in `px` to `--ptr-y`, driving indicator `height` directly.
   - When `damped >= trigger` (`56`), switch indicator text from `"Pull to refresh"` to `"Release to refresh"`. (Because `trigger` is evaluated after damping, actual finger travel is roughly `108px` to reach `56`; this is intentional.)
3. Release & refresh lifecycle (handle `touchcancel` on the same path as `touchend`):
   - If `damped < trigger`, reset `--ptr-y` to `0` to collapse.
   - Otherwise enter refreshing state (`busy = true`), add `.is-refreshing` (CSS fixes `height: 44px`, shows spinner, sets label `"Refreshing..."`), `await onRefresh()`, then remove `.is-refreshing`, reset `--ptr-y` to `0`, clear `busy`, and reset the label back to `"Pull to refresh"`.
   - While `busy = true`, new pulls must not arm.

Hard Constraints:
- Container CSS must declare `overscroll-behavior-y: contain`—all touch listeners are `passive` and cannot call `preventDefault()`, so without `contain`, Chrome intercepts with browser-level page refresh.
- Indicator height must be driven directly by `--ptr-y` with no `transition` along the drag path (direct manipulation must not lag); attach `transition` only to the `0 <-> 44px` state snaps.
- The indicator must occupy layout space (growing via `height`), not `transform`—pushing list content down creates the authentic iOS pull-to-refresh feel.
- Under `prefers-reduced-motion: reduce`, retain both the gesture and the spinner (as a status indicator rather than decoration), and document this intentional trade-off in comments.
- Document known limitations in code comments: arming checks run once on `touchstart` (scrolling up then pulling down in one touch will not engage mid-gesture); exponential-damping trigger conversion is `fingerTravel = -max * ln(1 - trigger / max)`.

Acceptance Criteria:
- At scroll top, pulling down grows the indicator frame-by-frame while pushing list content downward; label switches once damped distance crosses `56`.
- Pulling `80px` (damped `~52`) and releasing collapses without refreshing; pulling `120px` and releasing triggers refresh.
- Pulling again while refreshing does not arm; after refresh finishes, label resets to `"Pull to refresh"`.
- Pulling when the list is not at scroll top does not activate the indicator.
- On Chrome Android, pulling past scroll top does not trigger the browser's native page-refresh gesture (`contain` holds).

## Do NOT Do

- Do NOT attach a non-passive `touchmove` listener just to call `preventDefault()` — it causes dropped scroll frames; `overscroll-behavior` handles this natively.
- Do NOT position the indicator `position: absolute` floating over the list — pushing content down is what conveys physical pulling rather than an overlay popping in.
- Do NOT use a spring curve for overscroll resistance — this model uses saturating exponential damping (never reaching `max`), and mixing it with spring overshoot makes pulling to the limit feel inconsistent.
- Do NOT let the indicator keep tracking finger position during the refreshing state — once `busy` starts, lock to a fixed height (`44px`), as a wobbling spinner looks broken.
