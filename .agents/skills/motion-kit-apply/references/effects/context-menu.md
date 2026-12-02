---
id: context-menu
name: Long-Press Context Menu
layer: mobile
nature: Feedback
platform: touch
source: iOS 14+ UIContextMenu / Radix ContextMenu (fingertip origin + auto-flip bounds)
---

# Long-Press Context Menu (context-menu)

## Framework-Agnostic Implementation Spec

Implement a mobile long-press context menu using native Pointer Events + CSS, zero dependencies.

Core Principle: Three things happen simultaneously — the entire page scales down slightly, the background blurs/dims, and the menu expands from the exact fingertip point. Missing any one prevents the gesture from reading as "entered another mode."

  <!-- Background stage pushed away -->
  <div class="stage"> ...page content... </div>

  <!-- Menu dynamically inserted into body by JS -->
  <div class="ctx" style="left/top/width/height = bounds">
    <div class="ctx-menu" role="menu" style="left;top;--ox;--oy">
      <button role="menuitem">Share</button>
      ...
    </div>
  </div>

Implementation:
- Trigger after holding on the target element for 480ms (same threshold as standard long-press). Must record clientX / clientY at the moment of pointerdown — no event is available inside the timer callback.
- On trigger:
    1. Add .is-open to stage -> transform: scale(0.96); filter: brightness(0.92), transition 160ms cubic-bezier(0.22, 1, 0.36, 1), transform-origin: 50% 42%.
    2. Insert backdrop + menu. Backdrop is position: fixed, sized/positioned to bounds (defaults to full viewport), background rgba(0,0,0,0.22).
    3. Menu is position: absolute, background rgba(30,36,48,0.92) + backdrop-filter: blur(24px) saturate(180%), border-radius 14px, min-width 196px.
- Positioning algorithm (pure function, tested independently):
    x = fingerX + 6; if x + menuWidth > rightBound -> x = fingerX - 6 - menuWidth
    y = fingerY + 6; if y + menuHeight > bottomBound -> y = fingerY - 6 - menuHeight
    Clamp both to [bound + 8, bound - 8 - ownSize]
    ox = clamp((fingerX - x) / menuWidth, 0, 1)   // 0 means fingertip is on the left
    oy = clamp((fingerY - y) / menuHeight, 0, 1)
    -- Apply both directly as transform-origin: calc(ox*100%) calc(oy*100%)
- Entrance: menu @starting-style { transform: scale(0.86); opacity: 0 } -> scale(1). Use scale only, never translation — translation reads as "flying in from elsewhere," whereas this must feel like "growing out from under the finger."
- Dismissal: click outside menu / press Escape / page scroll / window resize. Close with scale(0.94) + opacity 0 over 160ms, then remove nodes when done.
- Accessibility: role="menu" / role="menuitem"; move focus to the first item on open; Up/Down arrows navigate items; restore focus to the trigger element on close.

Hard Constraints:
- The backdrop is the menu's positioning parent, so the menu's left/top must subtract the backdrop's offset (bounds.left / bounds.top); otherwise the menu shifts by an entire bounds offset.
- Measure menu dimensions with offsetWidth / offsetHeight, NEVER getBoundingClientRect() — at that moment the menu is at its scale(0.86) starting state, so rect returns scaled-down dimensions and breaks edge-flipping math.
- Attach the scroll listener to document in the capture phase so any nested scroll container is heard.
- After long-press triggers, suppress the immediately following click (otherwise opening the context menu also activates the detail view), but auto-expire the suppression after a few hundred milliseconds — otherwise menu items themselves cannot be clicked.

Acceptance Criteria:
- Hold 480ms in the center of the screen -> page scales to 0.96 and dims; menu appears to the bottom-right of the fingertip with a 6px gap.
- Hold near the right edge -> menu flips to the left of the fingertip and stays completely inside the container (no overflow).
- Hold near the bottom edge -> menu flips above the fingertip.
- Hold in the bottom-right corner -> flips on both axes.
- Menu larger than available space -> pins to top-left bound and still never overflows.
- Click a menu item -> callback receives that item and closes; click outside / press Esc / scroll -> closes.
- After closing, stage transform resets to none and focus returns to the pre-open element.
- Releasing after long-press triggers no extra click on the target element.

## Do NOT Do

- Do NOT use `getBoundingClientRect()` to measure an element currently running a `scale` entrance animation.
- Do NOT position the menu with `position: absolute` relative to `body` while computing coordinates in viewport space — `fixed` and `absolute` use different coordinate frames and will always misalign.
- Do NOT make the backdrop cover the entire viewport while clamping to a smaller inner `bounds` — size the backdrop directly to `bounds`.
- Do NOT leave `will-change: transform` permanently on the menu.
- Do NOT make the long-press `click` suppression permanent — it will swallow clicks on the menu items themselves.
