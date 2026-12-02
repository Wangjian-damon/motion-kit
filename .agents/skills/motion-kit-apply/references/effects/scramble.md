---
id: scramble
name: Cyber Text Scramble Decode
layer: motion
nature: Rhythm
platform: both
source: Terminal / sci-fi decryption text (deterministic frame function + tabular-nums)
---

# Cyber Text Scramble Decode (scramble)

## Framework-Agnostic Implementation Spec

Core Principle:
Build zero-library Cyber Terminal Text Scramble Decode. A pure function maps progress `p` (`0..1`) so text remains fully scrambled for the first `35%` and settles left-to-right over the remaining `65%`, updating `textContent` in `rAF` without adding/removing DOM nodes and paired with monospace typography for zero reflow.

Implementation:
1. Pure function `scrambleFrame(text, p, seed = 0, glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@*+=<>/\|')`:
   - Split by code points with `chars = [...text]` (never `split('')`, which splits emojis).
   - Per-character settle threshold: `settle(i) = 0.35 + (i / Math.max(1, n - 1)) * 0.65`.
   - Iterate `chars`: preserve spaces and newlines verbatim; output original character if `p >= settle(i)`; otherwise select glyph at staggered index `k = (seed * 31 + i * 17 + Math.floor(p * 24) * 7) % glyphs.length`.
2. Controller `scrambleText(el, { duration = 900 })`:
   - Store the original text in a `WeakMap` (never pollute DOM attributes).
   - `replay()`: if `prefers-reduced-motion: reduce`, write original text immediately and return; otherwise run `rAF` with `p = Math.min(1, (now - t0) / duration)`, write `scrambleFrame` to `el.textContent`, and at `p >= 1` force-write the exact original text and stop the loop.
   - Expose `setText(next)` and `stop()` (which calls `cancelAnimationFrame` and restores original text on unmount).

Hard Constraints:
- Target text container must use a `monospace` font or fixed width to prevent character-width changes from jittering the line horizontally.
- Spaces and newlines must be preserved verbatim and never replaced with scramble glyphs.
- The final frame must force-write the exact original text, leaving zero leftover glyphs.
- Under `prefers-reduced-motion: reduce`, skip decoding and show the original text directly.

Acceptance Criteria:
- At `p = 0`, all non-whitespace characters are scrambled and total character count matches the original; at `p = 0.6`, the left portion is settled while the right is still cycling; at `p = 1`, 100% of the original text is restored.
- Mixed CJK/Latin strings and emojis decode cleanly with zero half-corrupted characters.
- Zero layout width jitter throughout the animation, and `rAF` stops on completion.

## Do NOT Do

- Do NOT split every character into its own `<span>` animated by CSS — it bloats the DOM unnecessarily when updating a single node's `textContent` is lightest.
- Do NOT use the same random index for every character — having the whole line flash in unison looks like a blinking brick.
- Do NOT apply this directly to proportional-font paragraphs without locking width — varying character widths will shake the entire line horizontally.
