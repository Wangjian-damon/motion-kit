---
id: book-3d
name: 3D Hardcover Book Showcase
layer: 3d
nature: Material
platform: both
source: 5-face preserve-3d hardcover book (hover peek + click 132° hinge open)
---

# 3D Hardcover Book Showcase (book-3d)

## Framework-Agnostic Implementation Spec

Implement a zero-dependency 3D hardcover book showcase with cover opening and closing (3D Hardcover Book Showcase).

Core Principle: Assemble a front cover, inner pages, back cover, spine, and textured page fore-edge from five preserve-3d planes to give genuine 3D book thickness; slightly crack the cover open on hover to signal interactivity, and swing it 132° around the left spine hinge on click or keyboard activation to display the inside pages.

Implementation:
1. Pure function bookCoverAngle(open, hover = false):
   - Return -132 if open is truthy; otherwise return -28 if hover is truthy; default to 0.
2. Five-plane true 3D assembly (W = 112px, H = 152px, thickness T = 22px, stage perspective: 920px):
   - Book container: transform-style: preserve-3d; idle transform: rotateY(-24deg) rotateX(8deg); open transform: rotateY(-6deg) rotateX(3deg) translateX(24px); transition: transform 520ms cubic-bezier(0.22, 1, 0.36, 1).
   - Hardcover front: transform-origin: left center; transform: translateZ(T/2) rotateY(var(--book-a, 0deg)); transition: transform 620ms cubic-bezier(0.22, 1, 0.36, 1); add an inner highlight crease along the left edge to simulate hardcover binding.
   - Inner pages: inset: 3px 3px 3px 2px; transform: translateZ(T/2 - 2px); subtle light paper gradient background with legible typography.
   - Back cover: transform: translateZ(-T/2).
   - Left spine: left: 0; width: T; transform-origin: left center; transform: translateZ(-T/2) rotateY(-90deg).
   - Right fore-edge paper grain: right: 2px; top/bottom: 3px; width: T - 4px; repeating-linear-gradient(90deg, #d6dde8 0 2px, #f2f5fa 2px 4px); transform-origin: right center; transform: translateZ(-T/2 + 2px) rotateY(90deg).
3. Interaction and accessibility:
   - Only under @media (hover: hover) and when closed, hover slightly lifts the book and cracks the cover open to -24deg (never opening fully on hover, preventing cursor jitter).
   - Click or press Enter / Space while focused to toggle the open state, syncing aria-expanded and --book-a.
4. Reduced motion:
   - Under prefers-reduced-motion: reduce, remove transform/transition on book and cover, hide spine/back cover/fore-edge, and set cover opacity: 0 when open to cleanly reveal the inner pages.

Hard Constraints:
- The cover must set transform-origin: left center and apply translateZ(T/2) rotateY(...) in that exact order so it pivots on the spine hinge without Z-clipping through the book.
- Must separate "hover peek" from "click-locked open"; never open 130°+ on pure hover, which causes boundary oscillation.
- Must support keyboard Enter/Space and aria-expanded; never import Three.js.

Acceptance Criteria:
- At rest, the 3D spine, cover binding crease, and right-edge paper grain are clearly visible; hovering cracks the cover open to reveal a corner of the inner pages.
- Clicking or pressing Enter smoothly swings the cover open 132° to display the inner pages centered without clipping; clicking again smoothly closes it.
- With reduced motion enabled, degrades to a crisp 2D cover/page toggle card with all content fully readable.

## Do NOT Do

- Do NOT leave the cover's `transform-origin` at the default `center` — rotating it will slice straight through the book like a revolving door.
- Do NOT open the cover directly to `-140deg` on pure `:hover` — once the cover swings away, the cursor leaves the hit area, snapping it shut in an infinite jitter loop.
- Do NOT draw only two flat sheets (cover and page) without the spine and fore-edge paper grain — without thickness, the hardcover material loses all credibility.
