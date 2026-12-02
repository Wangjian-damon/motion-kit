---
id: voice-wave
name: AI Symmetric Voice Waveform
layer: motion
nature: Feedback
platform: both
source: ChatGPT Voice / Siri waveform (center Hann envelope + dual harmonics + scaleY)
---

# AI Symmetric Voice Waveform (voice-wave)

## Framework-Agnostic Implementation Spec

Core Principle:
Zero-dependency AI symmetric voice spectrum waveform (AI Voice Waveform). A pure function multiplies a centered sine envelope by dual counter-propagating harmonics to compute each bar's normalized height in `0.16..1.0`, driving `transform: scaleY()` strictly via CSS custom properties, supporting smooth transitions across three states or live volume with automatic offscreen and background pausing.

Implementation:
1. Pure function `voiceBarHeight(index, count, time, energy = 0.5)`:
   - Centered envelope: `env = Math.sin(Math.PI * (index + 0.5) / count)`;
   - Dual counter-propagating harmonics: `w = 0.5 + 0.32 * Math.sin(time * 5.2 + index * 0.85) + 0.18 * Math.sin(time * 3.1 - index * 1.15)`;
   - Return `clamp(0.16 + env * clamp(energy, 0, 1) * clamp(w, 0, 1) * 0.84, 0.16, 1.0)`.
2. Zero-reflow CSS:
   - Container: `display: inline-flex; align-items: center; gap: 4px; height: 36px;`.
   - Each bar: `width: 3.5px; height: 100%; border-radius: 999px; transform-origin: center; transform: scaleY(var(--vw-h, 0.2)); will-change: transform;`.
3. Controller & power-saving constraints:
   - Map states `{ idle: 0.18, listening: 0.58, speaking: 1.0 }`, also accepting live `0..1` microphone volume directly; smooth energy each frame with `cur += (target - cur) * 0.1`.
   - Attach `IntersectionObserver` (pause `rAF` offscreen) and `visibilitychange` (pause `rAF` in background); under `prefers-reduced-motion: reduce`, draw only a single static symmetric frame and redraw once on state change; `destroy()` cancels `rAF` and unbinds listeners.

Hard Constraints:
- Must drive bar height strictly via `transform: scaleY()`; never animate `height` or `margin`.
- Must use the centered symmetric envelope plus dual harmonics; `Math.random()` jitter is forbidden.
- Must include offscreen/background dual pausing and single-frame static fallback under reduced motion.

Acceptance Criteria:
- 9 rounded spectrum bars pulse with centered symmetry—tall amplitude in the middle tapering naturally at both ends without mechanical repetition.
- Switching from `idle` to `speaking` smoothly ramps amplitude up within `~0.4s`, and switching back to `idle` settles gently down to a dotted resting line.
- `rAF` stops automatically when scrolled offscreen, backgrounded, or under reduced motion; zero memory leaks on unmount.

## Do NOT Do

- Do NOT generate bar heights with `Math.random()` every frame — it looks like loose-wire static noise with zero vocal rhythm.
- Do NOT mutate `el.style.height` every frame — it forces continuous 60fps layout reflow.
- Do NOT move all bars to equal heights in lockstep — without the centered sine envelope, the waveform loses its signature spindle silhouette.
