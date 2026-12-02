---
id: border-run
name: Animated Conic Glow Border
layer: fun
nature: Material
platform: both
source: Linear / Vercel glowing border cards (CSS @property + conic-gradient mask)
---

# Animated Conic Glow Border (border-run)

## Framework-Agnostic Implementation Spec

Implement a pure CSS (zero JS) animated rounded conic-gradient border beam (Animated Conic Border Beam).

Core Principle: Register a custom angle variable as <angle> using @property, drive a rotating conic-gradient on ::before, and hollow out the interior with dual mask + mask-composite so only a 1.5px rounded luminous border beam remains.

Implementation:
1. Register interpolatable angle variable:
   @property --beam-angle {
     syntax: '<angle>';
     initial-value: 0deg;
     inherits: false;
   }
   @keyframes beam-spin { to { --beam-angle: 360deg; } }
2. Container and beam pseudo-element:
   - .border-beam { position: relative; border-radius: 16px; }
   - .border-beam::before {
       content: ''; position: absolute; inset: 0; border-radius: inherit;
       padding: 1.5px; pointer-events: none;
       background: conic-gradient(from var(--beam-angle), transparent 0deg, transparent 230deg, rgba(184,255,61,0.9) 300deg, rgba(96,165,250,0.85) 340deg, transparent 360deg);
       -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
       mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
       -webkit-mask-composite: xor;
       mask-composite: exclude;
       animation: beam-spin 4s linear infinite;
     }
3. Reduced motion:
   - @media (prefers-reduced-motion: reduce) { .border-beam::before { animation: none; } }

Hard Constraints:
- Must use @property with syntax: '<angle>'; never update the angle every frame via JS rAF.
- Must write both -webkit-mask-composite: xor and mask-composite: exclude for Safari and Chrome compatibility.
- ::before must include pointer-events: none and border-radius: inherit.
- Under prefers-reduced-motion: reduce, must set animation: none to stop rotation.

Acceptance Criteria:
- A soft gradient beam spanning roughly 1/3 of the perimeter travels steadily around the rounded card border on a 4s cycle while the interior stays completely transparent and unobstructed.
- Punches out cleanly in both Chrome and Safari without rendering a solid color disc.
- Buttons inside the card remain freely clickable; enabling reduced motion freezes the beam immediately.

## Do NOT Do

- Do NOT fill the entire ring with a full 6-color rainbow gradient — it looks cheap and harsh; keep over 65% of the arc transparent or very dim.
- Do NOT nest a `width: 200%; height: 200%` rotating `div` inside the card to clip — it adds unnecessary DOM and exposes jagged edges at rounded corners.
- Do NOT forget the `@property` declaration — without it, CSS cannot interpolate the angle and the animation will not move at all.
