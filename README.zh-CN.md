<p align="right"><strong>简体中文</strong> · <a href="./README.md">English</a></p>

# Motion Kit

[![License: MIT](https://img.shields.io/badge/License-MIT-b8ff3d.svg)](./LICENSE)
[![AI Effect Cards](https://img.shields.io/badge/AI%20动效资产卡-69%20张实时可交互-60a5fa.svg)](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=zh)
[![Static UI Auditor](https://img.shields.io/badge/UI%20与动效静态审计-零依赖-22c55e.svg)](#方式-1作为-ai-ui-工艺与动效-skills-安装推荐任意技术栈一行安装)
[![Zero Runtime](https://img.shields.io/badge/运行时依赖-0-22c55e.svg)](#方式-3作为零依赖前端原语引入vue-3--taro--原生-web)
[![Tests](https://img.shields.io/badge/Tests-161%20passing-22c55e.svg)](#开发与校验)

**装上一次，让你的 AI 在任意技术栈里写出的界面天然更高级、更克制、少返工。**

一次安装即给 **Cursor / Claude Code / Antigravity / Codex** 装上三层互补能力：
1. **常驻 UI 工艺与动效默认宪法** —— 三档字色层级、4/8px 亲密性节奏、单屏唯一主按钮、克制缓动与锚点缩放、`min-w-0` 截断防破版与反 AI 模板味底线。
2. **69 张去库化跨平台动效规格** —— 涵盖高频产品微交互、AI 原生流式/语音交互、移动端物理手势、数据看板，以及按需启用的液态玻璃折射与 9 款零 Three.js 原生 WebGL 3D Shader；全部自带精确常量、降级契约与真实浏览器踩坑。
3. **交付前确定性审查（`motion-kit-review` + `motion-kit lint` + [在线工艺体检台](https://wangjian-damon.github.io/motion-kit/demo/audit.html?lang=zh)）** —— 零依赖 12 条静态规则扫描 CSS/WXSS/HTML/Vue/React/Tailwind，输出 0–100 工艺评分、逐行修复建议与一键 AI 修复 Prompt（`--prompt` / MCP `audit_ui_code`）。

> **[✦ 逛 AI 动效灵感画廊（69 张原地可交互）](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=zh)** · **[⚡ 在线 UI 工艺体检 & Before/After 对比台](https://wangjian-damon.github.io/motion-kit/demo/audit.html?lang=zh)** · **[Web 端展示面](https://wangjian-damon.github.io/motion-kit/demo/web.html)** · **[移动端展示面](https://wangjian-damon.github.io/motion-kit/demo/mobile.html)** · **[3D 与 WebGL 展厅 (22 场景)](https://wangjian-damon.github.io/motion-kit/demo/3d.html)** · **[`llms.txt`](https://wangjian-damon.github.io/motion-kit/llms.txt)**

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

执行一次安装，本机所有项目里的 AI Agent（**Cursor / Claude Code / Antigravity / Codex**）即同时获得 **`motion-kit-apply`**（日常写 UI 立刻生效的工艺与动效物理底线 + 反 AI 模板味 + 69 张跨平台动效规格）和 **`motion-kit-review`**（交付前 P0/P1/P2 分级审查 + Break-UI 抗压自检 + 静态 Lint 引导）：

```bash
# 全局安装双 Skill（默认英文消费卡适配全球生态，加 --lang zh 安装中文消费卡）
npx github:wangjian-damon/motion-kit install
npx github:wangjian-damon/motion-kit install --lang zh

# 团队项目级安装（写入当前仓库 .agents/skills/，随 Git 共享）
npx github:wangjian-damon/motion-kit install --project

# 对任意前端/小程序项目跑 12 条零依赖静态 UI 工艺与动效审计（含 0-100 评分）
npx github:wangjian-damon/motion-kit lint ./src --lang zh
npx github:wangjian-damon/motion-kit lint ./src --prompt --lang zh  # 直接生成 AI 修复 Prompt

# 兼容开放 Skills 生态
npx skills add wangjian-damon/motion-kit --skill motion-kit-apply
npx skills add wangjian-damon/motion-kit --skill motion-kit-review

# 终端速查 & 直接导出某张卡的去库化 Prompt（--lang zh 输出中文）
npx github:wangjian-damon/motion-kit list
npx github:wangjian-damon/motion-kit show state-button --lang zh
```

也可以直接把 [`https://wangjian-damon.github.io/motion-kit/llms.txt`](https://wangjian-damon.github.io/motion-kit/llms.txt) 喂给 **Cursor `@Docs`** / **Claude** / **Windsurf**。

### 方式 2：作为零依赖 MCP Server 挂载（按需检索 + 代码审计，0 上下文浪费）

内置零依赖 stdio MCP Server（提供 5 个工具：`search_motion_specs`、`get_motion_spec` 自定义参数覆盖、`list_motion_presets` 区分业务核心/展示层、`get_ui_craft_baseline` 工艺默认宪法、`audit_ui_code` 静态代码审计）：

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

## 69 张跨平台资产地图（按六大性质）

| 性质 | 回答的问题 | 已收录资产卡（点击 [AI 灵感库](https://wangjian-damon.github.io/motion-kit/demo/library.html?lang=zh) 在线体验与复制） |
|---|---|---|
| **反馈** (11) | 我的输入被接收了吗 | `tap` · `long-press` · `context-menu` · `ripple` · `glass-tap` · `state-button` · `cell-flash` · `confetti` · `shader-ripple` · `tooltip-group` · `voice-wave` |
| **连续** (10) | 这还是刚才那个东西吗 | `accordion` · `bottom-sheet` · `pop` · `seg` · `shared-element` · `toast-stack` · `fluid-height` · `dynamic-pill` · `shader-terrain` · `shader-metaballs` |
| **方向** (11) | 我从哪儿来、往哪儿去 | `anchor-popover` · `edge-back` · `swipe` · `sticky-title` · `scroll-fade` · `fold` · `fan` · `ring` · `tunnel` · `coverflow` · `shader-globe` |
| **权重** (9) | 这东西有多重 | `pull-refresh` · `detent` · `dock` · `snap-sheet` · `rubber-band` · `magnetic` · `mgrid` · `card-deck` · `shader-particles` |
| **材质** (14) | 这表面是什么做的 | `glass-base` · `refraction` · `tilt` · `spotlight` · `blob` · `border-run` · `cube` · `depth` · `sphere` · `book-3d` · `holo-card` · `shader-aurora` · `shader-orb` · `shader-torus` |
| **节奏** (14) | 多元素按什么顺序出场 | `number-flow` · `enter` · `count-up` · `split` · `bar-grow` · `sparkline-draw` · `ai-stream` · `bounce-text` · `glitch` · `scramble` · `orbit` · `bar-3d` · `flip-clock` · `shader-dna` |

完整按层/按性质自动同步索引见 [`effects/INDEX.md`](./effects/INDEX.md)。

---

## 开发与校验

```bash
# 编译 69 张卡片 → dist/registry.json + demo/registry.data.js + effects/INDEX.md + llms.txt + 自包含 Skills，并跑 161 项单测与零泄露门禁
npm run check

# 重新打包浏览器演示页全局包
npx esbuild demo/entry.js --bundle --format=iife --outfile=demo/motion-kit.global.js --minify
```

欢迎共建新动效卡！提交前请查看 **[CONTRIBUTING.md](./CONTRIBUTING.md)** 与 [`sources.md`](./sources.md)。

---

## License

本项目基于 **[MIT License](./LICENSE)** 开源 © 2025–2026 Wangjian-damon。
