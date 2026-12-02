---
id: blob
name: Organic Morphing Blob
layer: fun
nature: Material
platform: both
source: Pure CSS 8-radius organic droplet morphing (zero SVG, zero JS)
---

# Organic Morphing Blob (blob)

## Framework-Agnostic Implementation Spec

Implement a pure CSS (zero JS / zero SVG) organic fluid morphing blob (Organic Fluid Blob).

Core Principle: Use native CSS 8-value border-radius (four corners with independent horizontal and vertical radii paired complementarily between 32%–68%) interpolated in an 8s ease-in-out infinite loop for seamless fluid breathing morphs.

Implementation:
1. Keyframes (0% and 100% identical for seamless looping; adjacent horizontal and vertical pairs sum close to 100%):
   @keyframes blob-morph {
     0%, 100% { border-radius: 62% 38% 54% 46% / 44% 58% 42% 56%; }
     33%      { border-radius: 42% 58% 36% 64% / 58% 40% 60% 42%; }
     66%      { border-radius: 54% 46% 66% 34% / 38% 62% 38% 62%; }
   }
2. Element styling:
   - .blob { animation: blob-morph 8s ease-in-out infinite; background: radial-gradient(circle at 30% 30%, #b8ff3d, #3b82f6); }
3. Reduced motion:
   - @media (prefers-reduced-motion: reduce) { .blob { animation: none; border-radius: 58% 42% 54% 46% / 44% 56% 42% 58%; } }

Hard Constraints:
- Must use 8-value slash syntax border-radius (x1 x2 x3 x4 / y1 y2 y3 y4) with values constrained between 30%–70%.
- Loop start and end states must match continuously with zero frame jump.
- Under prefers-reduced-motion: reduce, stop the animation while preserving a static organic silhouette.

Acceptance Criteria:
- The element breathes and morphs smoothly like a liquid droplet with no sharp corners and no loop-boundary frame jump.
- Zero JS and zero SVG path redraws throughout.
- With reduced motion enabled, it rests in a soft static droplet shape.

## Do NOT Do

- Do NOT pull in an SVG Morph animation library or Canvas just for a fluid droplet.
- Do NOT set the cycle duration below 3 seconds — overly fast morphing looks anxious and cheap.
- Do NOT use only 4-value `border-radius` — without asymmetric horizontal/vertical tension, it loses the liquid feel.
