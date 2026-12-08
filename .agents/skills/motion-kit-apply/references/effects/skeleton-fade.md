---
id: skeleton-fade
name: Anti-Flash Skeleton Crossfade
layer: motion
nature: Continuity
platform: both
source: Linear / Vercel loading handoff (120ms delay gate + 220ms min show + compositor shimmer)
---

# Anti-Flash Skeleton Crossfade (skeleton-fade)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement an anti-flash skeleton loader handoff (Anti-Flash Skeleton Crossfade) with zero dependencies: gate skeleton visibility behind a `120ms` delay and enforce a `220ms` minimum display hold via a pure timer function so fast cached responses never flash a 1-frame skeleton, while slower loads render a compositor-only `translate3d` shimmer before crossfading into content.

Implementation:
1. Pure helper `skeletonRemaining(startedAt, now, { delay = 120, minShow = 220 })`:
   - Compute `elapsed = now - startedAt`.
   - If `elapsed < delay`, return `{ showSkeleton: false, remaining: 0 }` (skip skeleton completely).
   - Otherwise return `{ showSkeleton: true, remaining: Math.max(0, minShow - (elapsed - delay)) }`.
2. Compositor CSS:
   - Shimmer block: `position: relative; overflow: hidden;` with `::after { content: ''; position: absolute; inset: 0; transform: translate3d(-100%, 0, 0); background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent); animation: skel-sweep 1.4s ease-in-out infinite; }`.
   - Content wrapper: `transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1);` (`opacity: 0` while loading, `opacity: 1` when ready).
3. Lifecycle & Accessibility:
   - Set `aria-busy="true"` on the container while loading and `aria-hidden="true"` on skeleton placeholders.
   - Clear both delay and minimum-hold timers in `destroy()`.

Hard Constraints:
- Drive shimmer strictly with `::after` + `transform: translate3d()` — never animate `background-position`.
- Always apply the `120ms` delay gate + `220ms` min hold so fast loads never flicker.
- Under `prefers-reduced-motion: reduce`, set `animation: none` on the shimmer (keeping static placeholder blocks) and compress fade transitions to `1ms`.

Acceptance Criteria:
- A `60ms` API response displays content directly with zero skeleton frames shown.
- A `150ms` response reveals the skeleton at `120ms`, holds it for `220ms`, and smoothly crossfades content over `200ms`.
- Under reduced motion, shimmer stops completely while placeholders remain clear.

## Do NOT Do

- Do NOT show the skeleton at `0ms` immediately — fast cached fetches under `120ms` will flash awkwardly for 1–2 frames.
- Do NOT animate `background-position` for shimmer — it triggers main-thread repaints on low-end mobile devices.
