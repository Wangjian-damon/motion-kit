<p align="right"><strong>简体中文</strong> · <a href="./README.md">English</a></p>

# Motion Kit

[![License: MIT](https://img.shields.io/badge/License-MIT-b8ff3d.svg)](./LICENSE)
[![AI Effect Cards](https://img.shields.io/badge/AI%20动效资产卡-73%20张实时可交互-60a5fa.svg)](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=zh)
[![Static UI Auditor](https://img.shields.io/badge/UI%20与动效静态审计-零依赖-22c55e.svg)](#方式-1作为-ai-ui-工艺与动效-skills-安装推荐任意技术栈一行安装)
[![Zero Runtime](https://img.shields.io/badge/运行时依赖-0-22c55e.svg)](#方式-3作为零依赖前端原语引入vue-3--taro--原生-web)
[![Tests](https://img.shields.io/badge/Tests-170%20passing-22c55e.svg)](#开发与校验)

**说一句话需求，自动拼出高审美 UI 工艺与克制动效蓝图——任意技术栈一次交付。**

AI 时代没人会逐个翻找几十张动效卡片。MotionKit 给 **Cursor / Claude Code / Antigravity / Codex** 装上完整的 **Compose（自动编排）→ Apply（高工艺实现）→ Audit（静态体检）** 闭环：
1. **Compose 一句话自动编排（`motion-kit plan` + MCP `compose_ui_blueprint` + [在线一句话编排台](https://wangjian-damon.github.io/motion-kit/demo/composer.html?lang=zh)）** —— 输入一句业务需求（支持 `--from ./DESIGN.md` 继承项目色板与 `--style` 解耦视觉方向），0ms 本地自动组合场景布局工艺、严格封顶 4–6 项不打架的角色化动效预算、刻意「不做动效」克制清单、活体交互预览与可分享蓝图 PNG。
2. **Apply 工艺宪法 + 73 项原子规格 + 14 个零依赖 `shadcn` React/TS 组件（`motion-kit-apply` / `motion-kit add`）** —— 常驻三档字色、4/8px 节奏、单主 CTA 与反 AI 模板味底线，底层 73 张去库化物理规格（含面向 Vercel AI SDK / OpenUI 等流式场景的 `ai-stream` 与 `genui-message-shell`、斯涅尔液态玻璃与 9 款零 Three.js WebGL Shader）按需命中。
3. **Audit 交付前确定性体检（`motion-kit-review` + `motion-kit lint --prompt` + [在线体检台](https://wangjian-damon.github.io/motion-kit/demo/audit.html?lang=zh)）** —— 零依赖 18 条静态规则扫描 CSS/WXSS/HTML/Vue/React/Tailwind（含 `cn`/`clsx`/`cva`、Motion 动效、无障碍与小程序安全区），输出 0–100 工艺评分、SARIF CI 报告与一键 AI 修复 Prompt。

> **[⚡ 一句话 UI & 动效编排台（主入口）](https://wangjian-damon.github.io/motion-kit/demo/composer.html?lang=zh)** · **[🩺 在线 UI 体检 & Before/After 对比台](https://wangjian-damon.github.io/motion-kit/demo/audit.html?lang=zh)** · **[底层原子库 (73)](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=zh)** · **[Web 端展示面](https://wangjian-damon.github.io/motion-kit/demo/web.html)** · **[移动端展示面](https://wangjian-damon.github.io/motion-kit/demo/mobile.html)** · **[`llms.txt`](https://wangjian-damon.github.io/motion-kit/llms.txt)**

---

## 同一个业务 Prompt · 安装 MotionKit 前后对比

<p align="center">
  <a href="https://wangjian-damon.github.io/motion-kit/demo/audit.html?lang=zh#compare">
    <img src="./demo/preview-before-after.png" alt="安装 MotionKit 前后的真实业务弹窗对比（UI 工艺、截断抗压、态变按钮、堆叠轻提示与 Lint 校验）" width="100%" />
  </a>
</p>

## 实机预览画廊（浏览器真实渲染 · 0 外部依赖）

<table>
  <tr>
    <td width="50%">
      <a href="https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=zh">
        <img src="./demo/preview-gallery.png" alt="MotionKit AI 动效灵感画廊" width="100%" />
      </a>
      <p align="center"><b>高频产品微交互与 69 张可交互规范</b><br/><sub>态变按钮 · 堆叠轻提示 · 手风琴 · 锚点浮层 · 动态数字流 · 0.25× 慢放 · 一键复制 Prompt / Skill / <code>.mdc</code></sub></p>
    </td>
    <td width="50%">
      <a href="https://wangjian-damon.github.io/motion-kit/demo/3d.html">
        <img src="./demo/preview-3d.png" alt="MotionKit 原生 WebGL 3D 与真 Z 轴展厅" width="100%" />
      </a>
      <p align="center"><b>按需展示层：液态玻璃与原生 WebGL 3D（22 场景）</b><br/><sub>液态水银融合球 · DNA 双螺旋 · 全息地球 · 赛博地形 · 全息折射卡 · 3D 甩牌堆叠</sub></p>
    </td>
  </tr>
</table>

---

## 为什么不是又一个动效组件库

| 传统动效组件库 | MotionKit |
|---|---|
| 绑定 React / Framer Motion / GSAP 运行时 | **去库化 AI 资产**：任意技术栈（React / Vue / Tailwind / Taro / Flutter / SwiftUI）零幻觉复现 |
| 只给代码，不写参数依据与边界坑 | 每张卡写明**为什么是这个数**、**降级契约**、**`pointercancel` / Safari 实测坑**与**验收标准** |
| 引入几百 KB Three.js 与外部 3D 模型 | **9 款原生 WebGL 3D Shader**：0KB Three.js、DPR 1.5 封顶、离屏/后台双停帧与 Context 释放 |
| 看文档再跳去 Demo 找效果 | **所见即所得画廊 + 在线体检台**：69 张卡原地可玩，外加零安装 **0–100 工艺评分与 AI 修复 Prompt 生成器** |

---

## 快速开始

### 方式 1：作为 AI UI 工艺与动效 Skills 安装（推荐，任意技术栈，一行安装）

执行一次安装，本机所有项目里的 AI Agent（**Cursor / Claude Code / Antigravity / Codex**）即同时获得 **`motion-kit-apply`**（日常写 UI 立刻生效的工艺与动效物理底线 + 反 AI 模板味 + 73 张跨平台动效规格）和 **`motion-kit-review`**（交付前 P0/P1/P2 分级审查 + Break-UI 抗压自检 + 静态 Lint 引导）：

```bash
# 0. 扫描已有仓库：自动识别技术栈 / AI SDK / 设计 Token，输出工艺评分与仓库定制版 Cursor 规则
npx github:wangjian-damon/motion-kit scan . --write-rule --lang zh

# 1. 一句话自动编排整套 UI 工艺 + 视觉方向 + 角色化动效预算 + AI 交付 Prompt
npx github:wangjian-damon/motion-kit plan "带实时用量和重试策略的 SaaS 计费设置页" --stack react-tailwind --from ./DESIGN.md
npx github:wangjian-damon/motion-kit plan "小程序电商详情页带规格弹层" --stack taro

# 2. 一次拷贝多个零依赖 React + Tailwind + TS 原语组件（14 个组件，含 ai-stream 与 genui-message-shell）
npx github:wangjian-damon/motion-kit add --list
npx github:wangjian-damon/motion-kit add state-button accordion toast-stack

# 3. 全局安装双 Skill，或生成轻量 Cursor .mdc 规则
npx github:wangjian-damon/motion-kit install
npx github:wangjian-damon/motion-kit install --cursor-rule   # 写入 .cursor/rules/motion-kit-craft.mdc
npx github:wangjian-damon/motion-kit install --project       # 团队项目级 .agents/skills/

# 4. 对任意前端/小程序项目跑 18 条零依赖静态 UI 工艺与动效审计（含 0-100 评分）
npx github:wangjian-damon/motion-kit lint ./src --lang zh
npx github:wangjian-damon/motion-kit lint ./src --prompt --lang zh  # 直接生成 AI 修复 Prompt
npx github:wangjian-damon/motion-kit lint ./src --sarif             # 导出 SARIF 2.1.0 接入 CI 代码扫描

# 兼容开放 Skills 生态
npx skills add wangjian-damon/motion-kit --skill motion-kit-apply
npx skills add wangjian-damon/motion-kit --skill motion-kit-review

# 终端速查 & 直接导出某张卡的去库化 Prompt（--lang zh 输出中文）
npx github:wangjian-damon/motion-kit list
npx github:wangjian-damon/motion-kit show state-button --lang zh
```

也可以直接把 [`https://wangjian-damon.github.io/motion-kit/llms.txt`](https://wangjian-damon.github.io/motion-kit/llms.txt) 喂给 **Cursor `@Docs`** / **Claude** / **Windsurf**。

### 方式 2：作为零依赖 MCP Server 挂载（按需检索 + 代码审计，0 上下文浪费）

内置零依赖 stdio MCP Server（提供 6 个工具 + 原生 Resources `motion://baseline/en`、`motion://specs/{id}`、`motion://shadcn/{id}` 与 Prompts `motion-plan`、`motion-audit`、`motion-spec`）：

```bash
# Claude Code 一行挂载 MCP
claude mcp add motion-kit -- npx -y github:wangjian-damon/motion-kit mcp
```

或在 **Cursor / Antigravity / Windsurf 的 `mcp.json`** 中加入：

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

### 方式 3：作为零依赖前端原语引入（Vue 3 / Taro / 原生 Web）

```js
import MotionKit from './src/vue/index.js';
import './styles/motion.css';
import './styles/mobile.css';   // 移动端触控词汇（按需）
import './styles/glass.css';    // 液态玻璃材质层（按需）
import './styles/3d.css';       // 真 Z 轴 3D 层（按需）
import './styles/webgl.css';    // 原生 WebGL 3D Shader 层（按需）

app.use(MotionKit);
```

完整 Vue 指令、Taro 小程序适配、Token 体系与全部 CSS 类速查，请查看 **[docs/API.md](./docs/API.md)**；设计推导与双引擎实测见 **[docs/DESIGN.md](./docs/DESIGN.md)**。

---

## 73 张跨平台资产地图（按六大性质）

| 性质 | 回答的问题 | 已收录资产卡（点击 [AI 灵感库](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=zh) 在线体验与复制） |
|---|---|---|
| **反馈** (11) | 我的输入被接收了吗 | `tap` · `long-press` · `context-menu` · `ripple` · `glass-tap` · `state-button` · `cell-flash` · `confetti` · `shader-ripple` · `tooltip-group` · `voice-wave` |
| **连续** (11) | 这还是刚才那个东西吗 | `accordion` · `bottom-sheet` · `pop` · `seg` · `shared-element` · `toast-stack` · `fluid-height` · `dynamic-pill` · `skeleton-fade` · `shader-terrain` · `shader-metaballs` |
| **方向** (13) | 我从哪儿来、往哪儿去 | `anchor-popover` · `edge-back` · `swipe` · `sticky-title` · `scroll-fade` · `command-palette` · `tabs-direction` · `fold` · `fan` · `ring` · `tunnel` · `coverflow` · `shader-globe` |
| **权重** (10) | 这东西有多重 | `pull-refresh` · `detent` · `dock` · `snap-sheet` · `rubber-band` · `magnetic` · `mgrid` · `drag-reorder` · `card-deck` · `shader-particles` |
| **材质** (14) | 这表面是什么做的 | `glass-base` · `refraction` · `tilt` · `spotlight` · `blob` · `border-run` · `cube` · `depth` · `sphere` · `book-3d` · `holo-card` · `shader-aurora` · `shader-orb` · `shader-torus` |
| **节奏** (14) | 多元素按什么顺序出场 | `number-flow` · `enter` · `count-up` · `split` · `bar-grow` · `sparkline-draw` · `ai-stream` · `bounce-text` · `glitch` · `scramble` · `orbit` · `bar-3d` · `flip-clock` · `shader-dna` |

完整按层/按性质自动同步索引见 [`effects/INDEX.md`](./effects/INDEX.md)。

---

## 开发与校验

```bash
# 编译 73 张卡片与 14 个零依赖 shadcn 组件 → dist/registry.json + dist/shadcn/ + demo/registry.data.js + effects/INDEX.md + llms.txt + 自包含 Skills，并跑全部单测与零泄露门禁
npm run check

# 运行可复现基准评测（一句话编排精度、MCP 检索命中率、Before/After 工艺评分跃升、Token 预算与 Shadcn 自检）
npm run eval

# 运行真实大模型 BYOK 对比评测（支持 --dry-run 本地演练）
node evals/live-eval.mjs --dry-run

# 重新打包浏览器演示页全局包
npx esbuild demo/entry.js --bundle --format=iife --outfile=demo/motion-kit.global.js --minify
```

欢迎共建新动效卡！提交前请查看 **[CONTRIBUTING.md](./CONTRIBUTING.md)** 与 [`sources.md`](./sources.md)。

---

## License

本项目基于 **[MIT License](./LICENSE)** 开源 © 2025–2026 Wangjian-damon。
