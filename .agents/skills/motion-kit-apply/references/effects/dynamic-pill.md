---
id: dynamic-pill
name: Dynamic Status Pill
layer: motion
nature: Continuity
platform: both
source: Apple Dynamic Island / Family App (continuous container state morphing)
---

# Dynamic Status Pill (dynamic-pill)

## Framework-Agnostic Implementation Spec

Implement a zero-dependency dynamic status pill (Dynamic Pill / Status Island).

Core Principle: Keep the same single container DOM node intact across states, mapping idle / thinking / done / error via a pure function to compact/expanded shapes and semantic accents while synchronously transitioning border-radius (999px <-> 18px), padding, and a breathing status dot.

Implementation:
1. Pure function pillStateSpec(state):
   - Mapping table: { idle: { expanded: false, accent: 'neutral' }, thinking: { expanded: true, accent: 'accent' }, done: { expanded: false, accent: 'success' }, error: { expanded: true, accent: 'danger' } }; unknown states safely fall back to idle.
2. Continuous morphing CSS:
   - Base compact state: display: inline-flex; align-items: center; gap: 8px; padding: 7px 14px; border-radius: 999px; transition: padding 280ms cubic-bezier(0.22,1,0.36,1), border-radius 280ms cubic-bezier(0.22,1,0.36,1), border-color 220ms ease;
   - Expanded state .is-expanded: padding: 10px 18px; border-radius: 18px;
   - Left 7px circular status dot (flex: none): thinking state breathes on a 1.1s cycle (scale 1->1.35 and opacity 0.35); done shows a steady green dot; error shows a steady red dot; container border switches to matching subtle semantic accent colors.
3. Controller and reduced motion:
   - Expose setState(next) to update data-state, data-accent, .is-expanded, and invoke onChange.
   - Under prefers-reduced-motion: reduce, stop status dot pulsing, compress transitions to 1ms, and preserve semantic colors and text.

Hard Constraints:
- Never destroy and recreate the outer pill DOM node on state changes; pill border-radius must be 999px, never 50%.
- Status dot must set flex: none so long text never squashes it.

Acceptance Criteria:
- Switching across idle -> thinking -> done -> error smoothly expands and contracts the pill in place with synchronized border-radius and semantic border color transitions and zero flicker.
- The thinking status dot breathes smoothly; with reduced motion enabled, pulsing stops while status colors and text remain clear.

## Do NOT Do

- Do NOT write `border-radius: 50%` for a pill — horizontal capsules stretch into ugly olive ovals.
- Do NOT render separate `v-if` wrapper elements per state — it completely loses the continuity of a single morphing object.
- Do NOT omit `flex: none` on the status dot — slightly longer text will crush the dot flat.
