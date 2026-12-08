# MotionKit Effect Spec Index (Auto-Generated)

> Compiled automatically from `effects/*.md` via `node scripts/build-registry.mjs`. Do not edit manually.
> Contains **73** framework-agnostic, zero-library-leak motion specs. Prefer `Product` (`motion` / `mobile`) for everyday product UI; load `Showcase` (`glass` / `3d` / `webgl` / `fun`) only when explicitly requested.

## Feedback (11)

| id | Name | Tier | Platform | Summary | Spec |
|---|---|---|---|---|---|
| `cell-flash` | Live Table Cell Flash | Product (motion) | both | Directional green/red 80ms attack + 650ms decay pulse on live metric ticks, locked with tabular-nums so table columns never jitter horizontally. | `./effects/cell-flash.md` |
| `confetti` | Physics Confetti Cannon | Showcase (fun) | both | Zero-dependency WAAPI confetti burst launching colored particles from a button or viewport center with upward arc, gravity spin, and automatic DOM cleanup. | `./effects/confetti.md` |
| `context-menu` | Long-Press Context Menu | Product (mobile) | touch | Hold 480ms to gently scale down the background stage, blur backdrop, and expand a bounds-clamped menu directly from the fingertip with three-way edge flipping. | `./effects/context-menu.md` |
| `glass-tap` | Liquid Glass Tap Specular | Showcase (glass) | touch | Touch-focused specular bloom that concentrates light at the exact contact point, squishes with elastic rebound, and gracefully lingers before fading. | `./effects/glass-tap.md` |
| `long-press` | Long Press with Click Guard | Product (mobile) | touch | 480ms sustained press with subtle sink feedback, haptic buzz, movement cancellation, and a document-capture click suppressor so releasing never fires stray clicks. | `./effects/long-press.md` |
| `ripple` | Origin-Aware Click Ripple | Product (motion) | both | Expands a translucent circular wave from the exact pointer coordinates to the farthest element corner and self-removes cleanly on finish. | `./effects/ripple.md` |
| `shader-ripple` | WebGL Optical Water Ripples | Showcase (webgl) | both | Pointer-triggered Gaussian sine-wave refraction rings with subtle chromatic aberration and specular crests, supporting 6 concurrent auto-recycled ripple slots. | `./effects/shader-ripple.md` |
| `state-button` | Zero-Jitter Multi-State Button | Product (motion) | both | Stacks idle / loading / success / error labels in a single grid cell so width never jumps, with 400ms anti-flash minimum loading duration and double-submit lock. | `./effects/state-button.md` |
| `tap` | Zero-Latency Touch Press | Product (mobile) | touch | Applies crisp scale(0.955) + highlight on the exact pointerdown frame (0ms instead of CSS :active's 100ms mobile delay) and cancels cleanly if the finger scrolls away. | `./effects/tap.md` |
| `tooltip-group` | Warmup Tooltip Group | Product (motion) | web | Shared toolbar tooltip state machine: waits 400ms on cold hover to prevent accidental flicker, then switches at 0ms instantly across neighbors within a 300ms warmup window. | `./effects/tooltip-group.md` |
| `voice-wave` | AI Symmetric Voice Waveform | Product (motion) | both | Nine center-weighted sine-envelope bars animated strictly via compositor scaleY across idle, listening, speaking, or live mic energy with offscreen/tab-hide halt. | `./effects/voice-wave.md` |

## Continuity (11)

| id | Name | Tier | Platform | Summary | Spec |
|---|---|---|---|---|---|
| `accordion` | Smooth Grid Accordion | Product (motion) | both | Zero-measurement bidirectional disclosure using CSS Grid 0fr -> 1fr tracks, subtle inner fade/translate, chevron rotation, and automatic inert focus isolation when collapsed. | `./effects/accordion.md` |
| `bottom-sheet` | Draggable Bottom Sheet | Product (mobile) | touch | Touch-first modal sheet rising from the bottom edge: dismisses when dragged past 28% height or flicked fast (>0.55px/ms), otherwise springs smoothly back. | `./effects/bottom-sheet.md` |
| `dynamic-pill` | Dynamic Status Pill | Product (motion) | both | Single persistent container morphing smoothly across idle, thinking, done, and error states — transitioning pill radius, padding, semantic border, and breathing indicator dot. | `./effects/dynamic-pill.md` |
| `fluid-height` | Fluid Height Container | Product (motion) | both | ResizeObserver measures an unconstrained inner wrapper and writes a single subpixel CSS height variable so multi-step modals and accordions breathe smoothly across all browsers. | `./effects/fluid-height.md` |
| `pop` | Pure CSS @starting-style Popover | Product (motion) | both | Zero-JS enter/exit popover transitions powered by native CSS @starting-style and allow-discrete display transitions. | `./effects/pop.md` |
| `seg` | Sliding Segmented Control | Product (motion) | both | Shared background pill gliding smoothly across equal-width options via a single CSS index variable with subtle overshoot — zero pixel measurement. | `./effects/seg.md` |
| `shader-metaballs` | WebGL 3D Liquid Mercury Metaballs | Showcase (webgl) | both | Polynomial smooth-min blending 5 orbiting 3D chrome droplets plus 1 pointer-attracted droplet via 42-step SDF raymarching and iridescent specular reflections. | `./effects/shader-metaballs.md` |
| `shader-terrain` | WebGL 3D Wireframe Terrain | Showcase (webgl) | both | Single gl.LINES draw call rendering a 28×28 static-VBO terrain mesh displaced in the vertex shader with traveling valley ridges, elevation coloring, and horizon fog. | `./effects/shader-terrain.md` |
| `shared-element` | Shared Element View Transition | Product (motion) | both | Card-to-detail morph powered purely by browser-native View Transitions API (`view-transition-name`) with deterministic safe-ID generation and zero JS FLIP measurement. | `./effects/shared-element.md` |
| `skeleton-fade` | Anti-Flash Skeleton Crossfade | Product (motion) | both | Compositor-only translateX shimmer paired with a 120ms anti-flash delay gate and 220ms minimum show timer so fast responses never flicker a skeleton. | `./effects/skeleton-fade.md` |
| `toast-stack` | Sonner Stacked Toasts | Product (motion) | both | Stacks notifications cleanly with 14px peeking edges and 5% scale cascade, expands on hover with timer pause, and supports velocity-based horizontal swipe dismiss. | `./effects/toast-stack.md` |

## Direction (13)

| id | Name | Tier | Platform | Summary | Spec |
|---|---|---|---|---|---|
| `anchor-popover` | Anchored Popover & Viewport Flip | Product (motion) | both | Zero-Floating-UI anchored popover using native CSS Anchor Positioning with pure-function viewport flip/clamp fallback and trigger-aligned scale(0.95) entrance. | `./effects/anchor-popover.md` |
| `command-palette` | Command Palette & Prefix Filter | Product (motion) | web | Keyboard-first Cmd/Ctrl+K palette anchored at 16vh dropping in from scale(0.96) + -8px with prefix-ranked filtering and deterministic focus restoration. | `./effects/command-palette.md` |
| `coverflow` | 3D Cover Flow Gallery | Showcase (3d) | both | Classic Apple Cover Flow computed from a single relative-offset pure function: centered focal card forward in Z, side cards symmetrically angled ±42° with click, drag, and arrow keys. | `./effects/coverflow.md` |
| `edge-back` | Left-Edge Swipe Back | Product (mobile) | touch | Interactive drag-to-navigate starting within 20px of the left edge; commits back navigation past 1/3 viewport width or a crisp rightward flick. | `./effects/edge-back.md` |
| `fan` | 3D Card Fan Spread | Showcase (3d) | both | Cards stacked around a shared bottom pivot fan open symmetrically on hover by multiplying a single CSS spread coefficient — keeping the center card upright. | `./effects/fan.md` |
| `fold` | 3D Paper Fold Panel | Showcase (3d) | both | Hinged top-edge rotateX(-92deg → 0deg) origami disclosure that automatically toggles `inert` when collapsed so hidden controls never trap Tab focus. | `./effects/fold.md` |
| `ring` | Draggable 3D Ring Carousel | Showcase (3d) | both | Cards arranged in a true 3D Y-axis cylinder combining auto-orbit, pointer-capture dragging, and 0.96 inertia decay into a single unified angle variable with zero velocity jumps. | `./effects/ring.md` |
| `scroll-fade` | Scroll Edge Fade Mask | Product (motion) | both | Background-agnostic horizontal or vertical mask-image feathering that appears only where overflow remains and smoothly vanishes to 0px at either scroll boundary. | `./effects/scroll-fade.md` |
| `shader-globe` | WebGL 3D Holographic Globe | Showcase (webgl) | both | Analytical ray-sphere intersection (zero mesh, zero texture) rendering cosine-corrected lat/lon grid, dotted FBM continents, pulsing city beacons, and Fresnel atmosphere. | `./effects/shader-globe.md` |
| `sticky-title` | Scroll-Driven Sticky Hairline | Product (mobile) | both | Automatically fades in a crisp bottom hairline border as a sticky header scrolls past 0–48px via CSS `animation-timeline: scroll()` — zero JS, zero listeners. | `./effects/sticky-title.md` |
| `swipe` | Swipe-to-Reveal List Action | Product (mobile) | touch | Horizontal drag on mobile list rows revealing fixed-width actions behind; latches open past 40% travel or a quick leftward flick while preserving vertical scroll. | `./effects/swipe.md` |
| `tabs-direction` | Direction-Aware Tabs | Product (motion) | both | Index-delta directional panel transitions (+/-14px horizontal fade-in) with zero initial-mount animation and full WAI-ARIA arrow/Home/End keyboard navigation. | `./effects/tabs-direction.md` |
| `tunnel` | Infinite 3D Depth Tunnel | Showcase (3d) | both | Ten concentric frames flying along Z from -900px to +200px sharing one CSS @keyframes rule staggered via negative animation-delay so frame 0 is already full. | `./effects/tunnel.md` |

## Weight (10)

| id | Name | Tier | Platform | Summary | Spec |
|---|---|---|---|---|---|
| `card-deck` | 3D Draggable Card Stack | Showcase (3d) | both | Layered Z-axis card stack with 1:1 pointer-capture drag, coupled 3D yaw/tilt, crisp fling-to-back cycling past 82px, and pointercancel safety bounce-back. | `./effects/card-deck.md` |
| `detent` | Discrete Detent Slider | Product (mobile) | both | Stepped tactile slider that commits immediately on every notch crossing with optional haptic pulse and snaps crisply on release. | `./effects/detent.md` |
| `dock` | macOS Dock Magnification | Product (motion) | web | Quadratic distance-falloff icon magnification driven by layout offsetLeft (never jittering getBoundingClientRect) so neighbors scale smoothly with zero boundary kink. | `./effects/dock.md` |
| `drag-reorder` | Drag-to-Reorder List | Product (motion) | both | Zero-library sortable list with a 6px drag dead-zone, CSS-variable sibling displacement, unconditional pointercancel snap-back, and Alt+Arrow keyboard fallback. | `./effects/drag-reorder.md` |
| `magnetic` | Magnetic Pull Button | Product (motion) | web | Gently pulls a CTA button toward the cursor within a 90px field (capped at 14px offset) and springs cleanly back to rest on pointer exit. | `./effects/magnetic.md` |
| `mgrid` | Magnetic Repulsion Dot Grid | Showcase (fun) | web | Interactive dot matrix where points within 90px smoothly part away from the pointer along a quadratic falloff curve, seamlessly settling to zero at the edge. | `./effects/mgrid.md` |
| `pull-refresh` | Pull-to-Refresh with Damping | Product (mobile) | touch | Over-scroll drag gesture at list top with progressive resistance, threshold commit feedback, async loading hold, and smooth release snap-back. | `./effects/pull-refresh.md` |
| `rubber-band` | iOS Rubber-Band Overscroll | Product (motion) | both | Authentic UIScrollView hyperbolic overscroll damping (c = 0.55) that grows asymptotically heavier past bounds and springs cleanly back on release. | `./effects/rubber-band.md` |
| `shader-particles` | WebGL 3D Spiral Nebula Particles | Showcase (webgl) | both | Single gl.POINTS draw call projecting 1,500 three-arm 3D spiral galaxy particles with pointer yaw/pitch rotation, perspective sizing, and additive core bloom. | `./effects/shader-particles.md` |
| `snap-sheet` | Multi-Snap Bottom Sheet | Product (mobile) | touch | Three-detent bottom sheet (35% / 62% / 100%) using velocity-projected landing calculation and dedicated lowest-detent quick-dismiss ergonomics. | `./effects/snap-sheet.md` |

## Material (14)

| id | Name | Tier | Platform | Summary | Spec |
|---|---|---|---|---|---|
| `blob` | Organic Morphing Blob | Showcase (fun) | both | Pure CSS 8-value border-radius interpolation on an 8s breathing loop that turns any container or avatar into an organic liquid droplet — zero SVG, zero JS. | `./effects/blob.md` |
| `book-3d` | 3D Hardcover Book Showcase | Showcase (3d) | both | Five-face preserve-3d hardcover book with spine, striped page-edge, and inner spread: peeks open 24° on hover and swings open 132° around the left spine on click or keyboard. | `./effects/book-3d.md` |
| `border-run` | Animated Conic Glow Border | Showcase (fun) | both | Pure CSS @property angle variable driving a rotating conic-gradient masked to a 1px rounded border — zero JS, zero layout thrash. | `./effects/border-run.md` |
| `cube` | Pure CSS 3D Rotating Cube | Showcase (fun) | both | Six translucent faces positioned via rotate + translateZ(half-size) into a true 3D cube spinning smoothly on a single CSS @keyframes loop — zero JS, zero WebGL. | `./effects/cube.md` |
| `depth` | True Z-Axis Depth Card | Showcase (3d) | web | Places card layers at distinct translateZ elevations so real browser perspective creates natural parallax when tilted — zero manual JS offset math. | `./effects/depth.md` |
| `glass-base` | Liquid Glass Material Base | Showcase (glass) | both | Low-blur high-saturation translucent surface with continuous 1.5px diagonal specular rim and inner sheen — looks solid even without JS. | `./effects/glass-base.md` |
| `holo-card` | 3D Holographic Foil Card | Showcase (3d) | both | Pointer-driven 3D tilt synchronized with a color-dodge rainbow diffraction grating, overlay specular glare, and translateZ(24px) embossed content. | `./effects/holo-card.md` |
| `refraction` | Liquid Glass Edge Refraction | Showcase (glass) | both | Real optical edge bending using analytical rounded-bevel normals and Snell's Law refraction (IOR 1.52) encoded into an SVG feDisplacementMap + backdrop-filter, with geometry-pooled shared filters. | `./effects/refraction.md` |
| `shader-aurora` | WebGL Liquid Silk Aurora | Showcase (webgl) | both | Native WebGL fullscreen-triangle 2D Simplex Noise domain-warping FBM aurora with subtle pointer fluid ripples, DPR 1.5 cap, offscreen halt, and CSS gradient fallback. | `./effects/shader-aurora.md` |
| `shader-orb` | WebGL AI Energy Orb | Showcase (webgl) | both | Noise-perturbed SDF sphere with cubic Fresnel rim and soft outer glow supporting exponentially smoothed idle / listening / thinking energy states on transparent canvas. | `./effects/shader-orb.md` |
| `shader-torus` | WebGL 3D Raymarched Chrome Torus | Showcase (webgl) | both | Zero-mesh 44-step SDF raymarching sculpting a twisted liquid-chrome torus with central-difference normals, iridescent Fresnel sheen, and damped pointer 3D rotation. | `./effects/shader-torus.md` |
| `sphere` | 3D Fibonacci Dot Sphere | Showcase (3d) | both | Distributes 120–150 CSS dots evenly across a true 3D sphere using golden-angle Fibonacci lattice math (zero polar clumping) on a smooth preserve-3d spin. | `./effects/sphere.md` |
| `spotlight` | Pointer Spotlight & Border Glow | Product (motion) | web | Smooth lerp-tracked radial spotlight and 1px border illumination on dark cards without touching transform, composing conflict-free with tilt or scale. | `./effects/spotlight.md` |
| `tilt` | 3D Card Tilt & Glare | Product (motion) | web | Damped desktop pointer tilt coupled with directional specular glare that halts its rAF loop immediately once settled and disables cleanly on coarse touch screens. | `./effects/tilt.md` |

## Rhythm (14)

| id | Name | Tier | Platform | Summary | Spec |
|---|---|---|---|---|---|
| `ai-stream` | AI Token Stream & Smart Auto-Scroll | Product (motion) | both | Soft 220ms blur-to-crisp reveal for incoming AI chunks without breaking text selection, paired with smart scroll-lock that yields the instant a user scrolls up and re-locks near the bottom. | `./effects/ai-stream.md` |
| `bar-3d` | 3D Isometric Data Bars | Showcase (3d) | both | True 3-face preserve-3d solid isometric bars with stepped lighting across top/front/side faces, 280ms-capped stagger entry, and zero-delay smooth height updates. | `./effects/bar-3d.md` |
| `bar-grow` | Data Bar Scale Growth | Product (motion) | both | Compositor-only scaleX/scaleY bar growth on viewport entry with 320ms capped stagger; live data updates morph in-place without resetting to zero. | `./effects/bar-grow.md` |
| `bounce-text` | Wave Bounce Typography | Showcase (fun) | both | Splits headlines into CJK characters and Latin words once on mount, rippling a crisp 32ms staggered wave bounce on hover or trigger. | `./effects/bounce-text.md` |
| `count-up` | Number Count-Up & Odometer | Product (motion) | both | Two zero-dep modes: smooth rAF formatted count-up for single hero KPIs, and CSS translateY digit-column odometer for dozens of simultaneous live metrics. | `./effects/count-up.md` |
| `enter` | Viewport Staggered Reveal | Product (motion) | both | IntersectionObserver-driven 16px rise + fade with 70ms stagger capped so long lists never feel sluggish; zero scroll listeners. | `./effects/enter.md` |
| `flip-clock` | 3D Split-Flap Mechanical Clock | Showcase (3d) | both | Airport departure board / Braun split-flap digits: 4-layer hinged halves fold down in two 90° relays with mid-fold hinge darkening, animating only changed digits. | `./effects/flip-clock.md` |
| `glitch` | Cyber Glitch Typography | Showcase (fun) | both | Pure CSS ::before/::after cyan-magenta chromatic offset and clip-path slices that stay 100% readable most of the cycle and burst briefly via steps(1). | `./effects/glitch.md` |
| `number-flow` | Live Rolling Number Flow | Product (motion) | both | Right-aligned digit-keyed slot roller for live prices, balances, and counters — only changed digits roll smoothly with tabular-nums stability and full screen-reader isolation. | `./effects/number-flow.md` |
| `orbit` | 3D Orbital Satellites | Showcase (3d) | both | Pure CSS counter-rotating 3D orbital badges (rotateY(a) → translateZ(r) → rotateY(-a)) so orbiting icons always stay upright facing the viewer. | `./effects/orbit.md` |
| `scramble` | Cyber Text Scramble Decode | Product (motion) | both | Deterministic left-to-right glyph decoding from noise to final copy by updating textContent only — zero DOM thrash, CJK-safe, and width-stable. | `./effects/scramble.md` |
| `shader-dna` | WebGL 3D DNA Double Helix | Showcase (webgl) | both | Single gl.POINTS draw call rendering 700+ static-VBO double-helix strand and base-pair particles with GPU 3D rotation, pointer tilt, additive glow, and depth bokeh. | `./effects/shader-dna.md` |
| `sparkline-draw` | SVG Sparkline Draw-In | Product (motion) | both | Pure geometry generator producing a minimal SVG trendline and gradient fill that strokes left-to-right over 520ms with staggered area fade and terminal dot pop. | `./effects/sparkline-draw.md` |
| `split` | Split Word / Char Reveal | Product (motion) | both | Splits headings into words or CJK characters once on mount and cascades their entrance purely via CSS transition-delay — zero per-frame JS work. | `./effects/split.md` |
