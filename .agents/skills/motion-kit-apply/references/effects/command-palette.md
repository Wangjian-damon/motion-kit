---
id: command-palette
name: Command Palette & Prefix Filter
layer: motion
nature: Direction
platform: web
source: Linear / Raycast / Vercel Cmd+K (16vh top anchor + scale(0.96) drop + focus restore)
---

# Command Palette & Prefix Filter (command-palette)

## Framework-Agnostic Implementation Spec

Core Principle:
Implement a zero-dependency keyboard-first Command Palette (`Cmd/Ctrl+K`) anchored near the top (`min(16vh, 120px)`) so filtering never shifts the search input vertically, entering from `scale(0.96) translate3d(0, -8px, 0)` over `200ms ease-out`, ranking prefix matches ahead of substring matches, and restoring keyboard focus cleanly on close.

Implementation:
1. Pure helpers:
   - `filterCommands(items, query)`: case-insensitive filtering that ranks `label.startsWith(q)` before substring matches across `label`/`keywords`/`id`.
   - `nextCommandIndex(current, count, delta)`: returns `-1` when `count <= 0`; otherwise computes `((current + delta) % count + count) % count` for wrap-around keyboard navigation.
2. Compositor CSS:
   - Backdrop: `position: fixed; inset: 0; display: grid; place-items: start center; padding-top: min(16vh, 120px); opacity: 0 -> 1 (150ms cubic-bezier(0.22, 1, 0.36, 1))`.
   - Dialog: `transform-origin: 50% 0%; transform: translate3d(0, -8px, 0) scale(0.96) -> translate3d(0, 0, 0) scale(1)` over `200ms cubic-bezier(0.22, 1, 0.36, 1)`.
   - List options (`role="listbox"` / `role="option"` + `aria-selected`): `120ms` background-color highlight transition with instant keyboard tracking.
3. Keyboard & Focus Loop:
   - Listen for `Cmd/Ctrl+K` (`preventDefault`) to toggle; cache `document.activeElement` on open and focus the search input on the next animation frame.
   - `ArrowDown` / `ArrowUp` step via `nextCommandIndex`; `Enter` executes active option; `Escape` or backdrop click closes and restores `prevFocus.focus()`.

Hard Constraints:
- Never open from `scale(0)` and never vertically center the dialog (`place-items: center` causes the input to jump as result count changes).
- Always cache and restore pre-open focus on `Escape` or dismissal.
- Under `prefers-reduced-motion: reduce`, remove translation/scale and compress transitions to `1ms`.

Acceptance Criteria:
- Pressing `Cmd/Ctrl+K` drops the palette smoothly within `200ms` and focuses the search input.
- Typing to narrow results keeps the search bar pinned at the exact same vertical Y coordinate.
- Pressing `Escape` restores `document.activeElement` to the trigger element.

## Do NOT Do

- Do NOT vertically center the command palette — shrinking results will jump the search box up and down while typing.
- Do NOT animate a slow `300ms` sliding highlight bar across rows when holding `ArrowDown` — keyboard selection must feel instantaneous.
