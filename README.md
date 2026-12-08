<p align="right"><strong>English</strong> · <a href="./README.zh-CN.md">简体中文</a></p>

# Motion Kit

[![License: MIT](https://img.shields.io/badge/License-MIT-b8ff3d.svg)](./LICENSE)
[![AI Effect Cards](https://img.shields.io/badge/AI%20Motion%20Specs-73%20Live-60a5fa.svg)](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=en)
[![Static UI Auditor](https://img.shields.io/badge/UI%20%26%20Motion%20Lint-Zero%20Deps-22c55e.svg)](#1-install-as-ai-agent-skills-recommended--any-stack-1-command)
[![Zero Runtime](https://img.shields.io/badge/Runtime%20Deps-0-22c55e.svg)](#3-use-as-zero-dependency-primitives-vue-3--taro--vanilla-web)
[![Tests](https://img.shields.io/badge/Tests-170%20passing-22c55e.svg)](#development--verification)

**One sentence in, intentional UI craft & restrained motion out — in any stack.**

Nobody in the AI era wants to shop through 73 isolated motion demos one by one. MotionKit gives your coding agent (**Cursor, Claude Code, Antigravity, Codex**) a complete **Compose → Apply → Audit** UI engineering loop:
1. **Compose (`motion-kit plan` + MCP `compose_ui_blueprint` + [Live 1-Sentence Composer](https://wangjian-damon.github.io/motion-kit/demo/composer.html?lang=en))** — describe any screen in one sentence (optionally inheriting tokens `--from ./DESIGN.md` and picking a `--style` visual direction) → auto-compose tailored layout craft, a capped 4–6 role-mapped motion budget, an explicit **"Do NOT Animate"** restraint list, stack-specific guardrails, a live interactive preview, and a shareable Blueprint PNG.
2. **Apply (`motion-kit-apply` + 73 atomic specs + 14 zero-dep `shadcn` React/TS primitives)** — always-on UI craft & anti-AI-slop baseline plus 73 zero-dep physics specs (product micro-interactions, AI/Generative UI streaming shells, mobile gestures, plus opt-in Snell Liquid Glass & 9 zero-Three.js WebGL shaders) and multi-ID `motion-kit add ...` copy-paste React+Tailwind+TS components.
3. **Audit (`motion-kit-review` + `motion-kit lint --prompt` + [Live Browser Auditor](https://wangjian-damon.github.io/motion-kit/demo/audit.html?lang=en))** — zero-dependency 18-rule static auditor for CSS/WXSS/HTML/Vue/React/Tailwind (`cn`/`clsx`/`cva`, Motion props, a11y & MiniProgram) with a 0–100 Craft Score, SARIF CI export, 1-click AI Fix Prompt, and MCP `audit_ui_code`.

> **[⚡ 1-Sentence UI & Motion Composer (Start Here)](https://wangjian-damon.github.io/motion-kit/demo/composer.html?lang=en)** · **[🩺 Live UI Auditor & Before/After Lab](https://wangjian-damon.github.io/motion-kit/demo/audit.html?lang=en)** · **[Atomic Specs Library (73)](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=en)** · **[Web Showcase](https://wangjian-damon.github.io/motion-kit/demo/web.html)** · **[Mobile Showcase](https://wangjian-damon.github.io/motion-kit/demo/mobile.html)** · **[`llms.txt`](https://wangjian-damon.github.io/motion-kit/llms.txt)**

---

## Same Prompt · Before vs After Installing MotionKit

<p align="center">
  <a href="https://wangjian-damon.github.io/motion-kit/demo/audit.html?lang=en#compare">
    <img src="./demo/preview-before-after.png" alt="Before vs After installing MotionKit on a real Webhook & Billing settings modal" width="100%" />
  </a>
</p>

## Live Preview Gallery (Real Browser Captures · 0 External Deps)

<table>
  <tr>
    <td width="50%">
      <a href="https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=en">
        <img src="./demo/preview-gallery.png" alt="MotionKit AI Motion Inspiration Gallery" width="100%" />
      </a>
      <p align="center"><b>Product Micro-Interactions &amp; 69 Live Specs</b><br/><sub>State Button · Toast Stack · Accordion · Anchor Popover · Number Flow · 0.25× slow-mo · 1-click Prompt / Skill / <code>.mdc</code></sub></p>
    </td>
    <td width="50%">
      <a href="https://wangjian-damon.github.io/motion-kit/demo/3d.html">
        <img src="./demo/preview-3d.png" alt="MotionKit Native WebGL 3D & Spatial Showcase" width="100%" />
      </a>
      <p align="center"><b>Opt-in Spatial, Liquid Glass &amp; WebGL 3D (22 Scenes)</b><br/><sub>Raymarched Metaballs · DNA Helix · Holographic Globe · Wireframe Terrain · Holo Foil Card · 3D Card Deck</sub></p>
    </td>
  </tr>
</table>

---

## Why Not Another Motion Component Library?

| Traditional Motion Libraries | MotionKit |
|---|---|
| Locked to React, Framer Motion, or GSAP runtimes | **Framework-agnostic AI specs**: reproduce cleanly in React, Vue, Tailwind, Taro, Flutter, SwiftUI, or vanilla web |
| Ships code without explaining why constants exist | Every card documents **why each constant**, **degradation contracts**, **`pointercancel` & Safari pitfalls**, and **acceptance tests** |
| Heavy 3D bundles (Three.js + GLTF models) | **9 native WebGL 3D shaders** with 0KB Three.js, DPR 1.5 cap, offscreen/tab-hide halt & clean context disposal |
| Read docs in one tab, hunt demos in another | **WYSIWYG Gallery + Live Auditor**: all 69 cards run live in-place, plus an instant zero-install **0–100 Craft Score & AI Fix Prompt auditor** |

---

## Quick Start

### 1. Install as AI Agent Skills (Recommended — Any Stack, 1 Command)

Install once so your AI coding agents (**Cursor, Claude Code, Antigravity, Codex**) gain both an always-on **UI Craft & Motion Engineering baseline** (restraint, easing/scale physics, edge-case resilience, anti-AI-slop floor) + **73 cross-platform motion specs** (`motion-kit-apply`) and a **pre-ship P0/P1/P2 UI & motion auditor** (`motion-kit-review`):

```bash
# 0. Scan an existing repo: detect stack/AI SDKs/tokens, score Craft Quality & emit a tailored Cursor rule
npx github:wangjian-damon/motion-kit scan . --write-rule

# 1. Compose a complete UI craft + visual direction + role-mapped motion blueprint from ONE sentence
npx github:wangjian-damon/motion-kit plan "SaaS billing & webhook settings modal" --stack react-tailwind --from ./DESIGN.md
npx github:wangjian-damon/motion-kit plan "Mini-program product detail with SKU sheet" --stack taro

# 2. Copy zero-dependency React + Tailwind + TS primitives (14 components incl. ai-stream & genui-message-shell)
npx github:wangjian-damon/motion-kit add --list
npx github:wangjian-damon/motion-kit add state-button accordion toast-stack

# 3. Install Skills globally or generate a lightweight Cursor .mdc rule
npx github:wangjian-damon/motion-kit install
npx github:wangjian-damon/motion-kit install --cursor-rule   # writes .cursor/rules/motion-kit-craft.mdc
npx github:wangjian-damon/motion-kit install --project       # team-level .agents/skills/

# 4. Run the 18-rule zero-dependency static auditor (CSS / WXSS / HTML / Vue / React / Tailwind)
npx github:wangjian-damon/motion-kit lint ./src
npx github:wangjian-damon/motion-kit lint ./src --prompt   # Generate a ready-to-paste AI Fix Prompt
npx github:wangjian-damon/motion-kit lint ./src --sarif    # Emit SARIF 2.1.0 for GitHub Code Scanning

# Open Skills ecosystem compatible
npx skills add wangjian-damon/motion-kit --skill motion-kit-apply
npx skills add wangjian-damon/motion-kit --skill motion-kit-review

# Inspect or export any framework-agnostic prompt directly from CLI (--lang zh optional)
npx github:wangjian-damon/motion-kit list
npx github:wangjian-damon/motion-kit show state-button
```

Or drop [`https://wangjian-damon.github.io/motion-kit/llms.txt`](https://wangjian-damon.github.io/motion-kit/llms.txt) directly into **Cursor `@Docs`**, **Claude**, or **Windsurf**.

### 2. Connect as a Zero-Dependency MCP Server (On-Demand Retrieval + Static Audit)

MotionKit ships a built-in stdio MCP server with 6 tools plus native **Resources** (`motion://baseline/en`, `motion://specs/{id}`, `motion://shadcn/{id}`) and **Prompts** (`motion-plan`, `motion-audit`, `motion-spec`):

```bash
# Claude Code (1-line MCP registration)
claude mcp add motion-kit -- npx -y github:wangjian-damon/motion-kit mcp
```

Or add to **Cursor / Antigravity / Windsurf `mcp.json`**:

```json
{
  "mcpServers": {
    "motion-kit": {
      "command": "npx",
      "args": ["-y", "github:wangjian-damon/motion-kit", "mcp"]
    }
  }
}
```

### 3. Use as Zero-Dependency Primitives (Vue 3 / Taro / Vanilla Web)

```js
import MotionKit from './src/vue/index.js';
import './styles/motion.css';
import './styles/mobile.css';   // Touch vocabulary (optional)
import './styles/glass.css';    // Liquid Glass material layer (optional)
import './styles/3d.css';       // True Z-axis 3D layer (optional)
import './styles/webgl.css';    // Native WebGL 3D Shader layer (optional)

app.use(MotionKit);
```

See **[docs/API.md](./docs/API.md)** for all Vue directives, Taro composables, tokens, and CSS classes, and **[docs/DESIGN.md](./docs/DESIGN.md)** for the engineering design notes and browser test findings.

---

## 73 Cross-Platform Effect Specs (by Nature)

| Nature | Core Question | Shipped Cards (try live in [Gallery](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=en)) |
|---|---|---|
| **Feedback** (11) | Did the UI receive my input? | `tap` · `long-press` · `context-menu` · `ripple` · `glass-tap` · `state-button` · `cell-flash` · `confetti` · `shader-ripple` · `tooltip-group` · `voice-wave` |
| **Continuity** (11) | Is this still the same element? | `accordion` · `bottom-sheet` · `pop` · `seg` · `shared-element` · `toast-stack` · `fluid-height` · `dynamic-pill` · `skeleton-fade` · `shader-terrain` · `shader-metaballs` |
| **Direction** (13) | Where did it come from / go? | `anchor-popover` · `edge-back` · `swipe` · `sticky-title` · `scroll-fade` · `command-palette` · `tabs-direction` · `fold` · `fan` · `ring` · `tunnel` · `coverflow` · `shader-globe` |
| **Weight** (10) | How heavy does it feel? | `pull-refresh` · `detent` · `dock` · `snap-sheet` · `rubber-band` · `magnetic` · `mgrid` · `drag-reorder` · `card-deck` · `shader-particles` |
| **Material** (14) | What is this surface made of? | `glass-base` · `refraction` · `tilt` · `spotlight` · `blob` · `border-run` · `cube` · `depth` · `sphere` · `book-3d` · `holo-card` · `shader-aurora` · `shader-orb` · `shader-torus` |
| **Rhythm** (14) | How do multiple items enter? | `number-flow` · `enter` · `count-up` · `split` · `bar-grow` · `sparkline-draw` · `ai-stream` · `bounce-text` · `glitch` · `scramble` · `orbit` · `bar-3d` · `flip-clock` · `shader-dna` |

Full auto-synced index by nature and code layer: [`effects/INDEX.md`](./effects/INDEX.md).

---

## Development & Verification

```bash
# Compile all 73 effect cards & 14 zero-dep shadcn components -> dist/registry.json, dist/shadcn/, demo/registry.data.js, effects/INDEX.md, llms.txt & Skills, then run all unit, lint, MCP & zero-leak tests
npm run check

# Run reproducible Composer / MCP / Before-vs-After Craft Score / Token Budget / Shadcn benchmark suite
npm run eval

# Run BYOK live LLM comparison benchmark (or --dry-run)
node evals/live-eval.mjs --dry-run

# Rebundle browser showcase global script
npx esbuild demo/entry.js --bundle --format=iife --outfile=demo/motion-kit.global.js --minify
```

Want to add a new motion spec? Read **[CONTRIBUTING.md](./CONTRIBUTING.md)** and [`sources.md`](./sources.md).

---

## License

Licensed under the **[MIT License](./LICENSE)** © 2025–2026 Wangjian-damon.
