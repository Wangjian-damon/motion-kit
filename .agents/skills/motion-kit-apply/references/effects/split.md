---
id: split
name: Split Word / Char Reveal
layer: motion
nature: Rhythm
platform: both
source: Editorial SplitText reveal (CJK-aware tokenizer + CSS stagger)
---

# Split Word / Char Reveal (split)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-dependency mixed-script (CJK + Latin) word/character split text reveal (a lightweight SplitText replacement). At initialization, a mixed-script tokenizer splits text once into `<span>` elements carrying index `--i`, cascading upward via pure CSS `transition-delay: calc(var(--i) * 28ms)` with no runtime animation loop.

Implementation:
1. Pure tokenizer `splitTokens(text, by = 'word')`:
   - When `by === 'char'`, split by Unicode code points using `Array.from(text)` (never `split('')`, which breaks emoji).
   - When `by === 'word'`, use regex to emit each CJK character (`[\u3400-\u4dbf\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af\uf900-\ufaff]`) individually, keep contiguous non-whitespace non-CJK runs as whole words/numbers, and preserve whitespace runs separately.
   - Punctuation attachment: full-width/CJK punctuation (`[\u3000-\u303f\ufe10-\ufe1f\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65]+`) must not form standalone tokens; append it directly to the end of the preceding non-whitespace token.
2. One-time DOM split on mount:
   - Keep whitespace tokens as plain `TextNode`s without incrementing `--i`.
   - Wrap non-whitespace tokens in `<span class="split-unit" style="--i: <index>" aria-hidden="true">`.
   - Set `aria-label="<original text>"` on the container for coherent screen-reader narration, and provide `restore()` to revert to plain text.
3. CSS animation:
   - Initial state: `display: inline-block; opacity: 0; transform: translate3d(0, 14px, 0);`.
   - Transition: `transition: opacity 380ms cubic-bezier(0.22,1,0.36,1), transform 380ms cubic-bezier(0.22,1,0.36,1); transition-delay: calc(var(--i, 0) * 28ms);`.
   - Triggered state (`.is-in`, added once by `IntersectionObserver` then `unobserve`): `opacity: 1; transform: none;`.

Hard Constraints:
- Split the DOM only once at initialization; zero measurement or DOM rebuilding during scroll or resize.
- Line mode splits only on explicit `\n` newlines; never read `offsetTop` or `getBoundingClientRect` to measure soft line wraps.
- Under `prefers-reduced-motion: reduce`, zero out displacement, duration, and delay so headings are immediately readable.

Acceptance Criteria:
- Input `"Hello <CJK1><CJK2>，2026！"` (two CJK ideographs with full-width comma and exclamation mark) in `word` mode outputs `["Hello", " ", "<CJK1>", "<CJK2>，", "2026！"]` (5 tokens, 4 indexed spans; the space gets no index).
- CJK characters rise one by one, English words rise as whole words, and the trailing full-width comma rises attached to `<CJK2>`.
- Screen readers read the full sentence continuously rather than pausing per token.
- Under reduced motion, text is immediately visible with zero displacement.

## Do NOT Do

- Do NOT use `split(' ')` as a tokenizer — CJK text without spaces will fail completely.
- Do NOT use `split('')` to split characters — emoji and surrogate-pair glyphs will shatter into mojibake.
- Do NOT re-split the DOM inside `scroll` or `resize` handlers — it triggers severe layout thrashing and flicker.
