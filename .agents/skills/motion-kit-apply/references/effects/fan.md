---
id: fan
name: 3D Card Fan Spread
layer: 3d
nature: Direction
platform: both
source: Physical hand of cards (shared bottom pivot + single CSS spread factor)
---

# 3D Card Fan Spread (fan)

## Framework-Agnostic Implementation Spec

Implement a symmetrical card fan spread animation (Card Fan Spread), zero animation library dependencies.

Core Principle: Assign each card a single center-relative index --k (e.g., -2, -1, 0, 1, 2 for 5 cards), write transform uniformly as rotate(calc(var(--k) * var(--spread))) translateX(calc(var(--k) * var(--shift))), and update only --spread and --shift on hover or click to spread the entire hand symmetrically.

Implementation:
1. Center-relative index: write --k = i - (N - 1) / 2 for N cards (modern browsers can also fall back to pure CSS sibling-index() - (sibling-count() + 1) / 2).
2. CSS fan geometry:
   - .fan { --spread: 3.5deg; --shift: 6px; position: relative; display: grid; place-items: center; }
   - .fan-card {
       grid-area: 1 / 1; transform-origin: 50% 130%;
       transform: rotate(calc(var(--k, 0) * var(--spread))) translateX(calc(var(--k, 0) * var(--shift)));
       transition: transform 380ms cubic-bezier(0.34, 1.56, 0.64, 1);
     }
   - @media (hover: hover) { .fan:hover { --spread: 13deg; --shift: 22px; } }
   - Touch / click support: .fan.is-open { --spread: 13deg; --shift: 22px; }
3. Reduced motion:
   - @media (prefers-reduced-motion: reduce) {
       .fan { display: flex; gap: 10px; }
       .fan-card { transform: none !important; transition: none; }
     }

Hard Constraints:
- Never hardcode separate :nth-child() angles per card — everything must be computed uniformly from --k * --spread so adding or removing cards stays automatically centered and symmetric.
- transform-origin must be placed below the card's bottom edge (such as 50% 130%), never at the default center.
- Under prefers-reduced-motion: reduce, must switch to display: flex to lay cards flat so all cards do not stack inseparably in one grid cell.

Acceptance Criteria:
- 3, 5, and 7 cards all maintain exact left-right symmetry; hovering or clicking smoothly fans out into an elegant arc, and leaving/clicking again closes briskly.
- Enabling reduced motion automatically arranges cards into a horizontal row with every card fully visible.

## Do NOT Do

- Do NOT leave `transform-origin` at the default `50% 50%` — the cards will just spin stacked on top of each other like a pinwheel.
- Do NOT compute `sin/cos` per card in a JS `mouseenter` handler — updating two CSS variables is the entire logic.
- Do NOT forget to switch the container to `display: flex` under reduced motion, otherwise stacked cards can never be opened or read.
