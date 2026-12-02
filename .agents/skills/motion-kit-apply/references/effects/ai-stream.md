---
id: ai-stream
name: AI Token Stream & Smart Auto-Scroll
layer: motion
nature: Rhythm
platform: both
source: ChatGPT / Claude / Antigravity streaming conversations (220ms chunk reveal + 36px smart lock-to-bottom)
---

# AI Token Stream & Smart Auto-Scroll (ai-stream)

## Framework-Agnostic Implementation Spec

Implement a zero-dependency AI token streaming soft-reveal and smart bottom-lock auto-scroll (AI Token Stream & Smart Auto-Scroll).

Core Principle: Append incoming text as independent inline <span> elements (append-only, never mutating existing content) that play a 220ms de-blur fade-in animation; maintain bottom-lock state via pure function isNearBottom(threshold = 36px) so scrolling up immediately unlocks without fighting the user's wheel, and scrolling back to the bottom automatically re-locks.

Implementation:
1. Pure function isNearBottom(scrollTop, scrollHeight, clientHeight, threshold = 36):
   - Return true if scrollHeight <= clientHeight;
   - Otherwise return (scrollHeight - (scrollTop + clientHeight)) <= threshold.
2. Fragment soft-reveal CSS:
   - Each appended inline fragment span: display: inline; animation: stream-in 220ms cubic-bezier(0.22, 1, 0.36, 1) both;
   - Keyframes: from { opacity: 0; filter: blur(2px); } to { opacity: 1; filter: none; }.
3. Smart bottom-lock controller:
   - Internal state locked defaults to true; listen to container scroll (passive: true), computing next = isNearBottom(...) on each event; when state changes, toggle the unlocked class and invoke onLockChange(locked) (for the caller to show/hide a "Scroll to bottom" button).
   - append(chunk): create an inline span and append it to the end of the container (never overwrite existing content or break user text selection); only execute el.scrollTop = el.scrollHeight when locked === true.
   - Expose scrollToBottom() (manually scroll to bottom and re-lock), clear() (empty container and re-lock), isLocked(), and destroy().
4. Reduced motion:
   - Under prefers-reduced-motion: reduce, disable the fragment fade-in animation (animation: none) while fully preserving smart bottom-lock behavior.

Hard Constraints:
- Never force-scroll the container back to the bottom while the user is scrolling up to inspect history.
- Never overwrite the entire innerHTML / textContent on each new token; must be append-only to keep existing text and selection stable.
- The near-bottom threshold must leave 24–40px of tolerance (36px recommended); never hardcode a 0px equality check.

Acceptance Criteria:
- During continuous streaming, new characters softly emerge like ink and the container smoothly follows to the bottom while users can select and copy earlier text uninterrupted.
- Scrolling up more than 36px mid-stream immediately stops hijacking scroll and notifies the unlocked state; scrolling back to the bottom or clicking "Scroll to bottom" seamlessly resumes following.
- With reduced motion enabled, new text appears crisp immediately without blur flicker; after teardown, the scroll listener is properly removed.

## Do NOT Do

- Do NOT unconditionally set `el.scrollTop = el.scrollHeight` inside the streaming callback — repeatedly yanking users back to the bottom while they scroll up to read code is infuriating.
- Do NOT use `el.innerHTML += chunk` — it re-parses the entire DOM every frame, causes severe flicker, and prevents users from ever selecting text to copy.
- Do NOT write the bottom-lock check as `scrollTop + clientHeight === scrollHeight` — even a 0.5px subpixel discrepancy will prevent locking.
