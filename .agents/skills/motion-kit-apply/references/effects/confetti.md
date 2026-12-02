---
id: confetti
name: Physics Confetti Cannon
layer: fun
nature: Feedback
platform: both
source: Celebration micro-interaction (native WAAPI ballistic burst + auto-cleanup)
---

# Physics Confetti Cannon (confetti)

## Framework-Agnostic Implementation Spec

Implement a zero-dependency physics confetti cannon burst using the native Web Animations API.

Core Principle: Create a pointer-events: none fixed container at the trigger origin (button center or viewport center), spawn 60–90 confetti pieces around a jittered uniform circle, animate them together via WAAPI using a three-keyframe "launch upward -> spin and fall with fade-out" trajectory, and automatically destroy the container on completion.

Implementation:
1. Reduced motion and throttling: return immediately without playing under prefers-reduced-motion: reduce; cap count at 60 on coarse-pointer touch devices.
2. Origin calculation: if a DOM element origin is provided, take its getBoundingClientRect() center (x, y); otherwise use the viewport center.
3. Batch confetti generation (default count = 90, duration = 1600ms):
   - Host container: position: fixed; inset: 0; pointer-events: none; overflow: hidden; z-index: 9999; aria-hidden="true".
   - Position each piece at (x, y), 8px wide by 5px tall with 2px border-radius, picking a random color from a high-contrast palette.
   - angle = (i / count) * Math.PI * 2 + random * 0.8 (uniform spread plus jitter to avoid clumping or spoke-wheel artifacts);
     power = 70 + random * 150;
     dx = cos(angle) * power; dy = sin(angle) * power * 0.75 - 90 (launch upward first);
     rot = (random - 0.5) * 900deg; per-piece life = duration * (0.7 + random * 0.5).
   - Three keyframes:
     0%: transform: translate3d(0,0,0) rotate(0deg), opacity: 1
     42%: transform: translate3d(dx, dy, 0) rotate(rot), opacity: 1
     100%: transform: translate3d(dx*1.32, dy+320px, 0) rotate(rot*1.6), opacity: 0
   - After appending all nodes, start animations together via bit.animate(keyframes, { duration: life, easing: 'cubic-bezier(0.16, 0.8, 0.3, 1)', fill: 'both' }).
4. Automatic cleanup: dual safeguard with Promise.all(anims.map(a => a.finished.catch(() => {}))) and setTimeout(cleanup, duration * 1.6 + 600) to cancel animations and remove() the container.

Hard Constraints:
- The container must set pointer-events: none and aria-hidden="true" so it never blocks page clicks.
- Must include dual-safeguard cleanup leaving 0 residual DOM nodes after playback.
- Under prefers-reduced-motion: reduce, skip completely (disable the entire layer).

Acceptance Criteria:
- Clicking the button launches confetti upward from the button's exact center before spinning and drifting down in all directions, vanishing completely within ~2 seconds.
- Inspecting document.body after completion confirms the confetti container is completely removed with zero leftover nodes.
- Other buttons on the page remain freely clickable during the burst.
- Under reduced motion, clicking produces zero animations and zero DOM nodes.

## Do NOT Do

- Do NOT import a tens-of-KB third-party particle or Canvas library just for a confetti burst.
- Do NOT use purely random angles without uniform spacing — confetti tends to clump on one side and leave empty gaps on the other.
- Do NOT interleave `appendChild` and `animate` inside the loop — create and append all nodes first, then start animations together.
