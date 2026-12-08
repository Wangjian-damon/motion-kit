/**
 * lint.js — Zero-dependency static UI Craft & Motion Engineering auditor + baseline spec.
 *
 * Pure functions (`lintSource`, `formatLintReport`, `getUiCraftBaseline`) can be called
 * directly from CLI (`motion-kit lint`), MCP (`audit_ui_code` / `get_ui_craft_baseline`),
 * and unit tests (`test/run.mjs`).
 */

const BASELINE_EN = `# MotionKit · UI Craft & Motion Engineering Baseline

Apply these defaults to every frontend component, dialog, list, form, and dashboard (framework-agnostic):

## 1. Motion Restraint & Physics
- Decide whether to animate first: high-frequency actions (typing, tab switching, bulk checkboxes, filtering) use no animation or <= 100ms; reserve 160-300ms for low-frequency state changes (modals, drawers, toasts, destructive feedback).
- Tempo scale: 80ms press -> 160ms micro-interaction cap -> 240ms default enter/popover -> 380ms panel/sheet (never exceed 400ms for routine UI controls).
- Easing discipline: entrances & popovers MUST use ease-out (default cubic-bezier(0.22, 1, 0.36, 1)) — never ease-in for entrances; on-screen movement uses ease-in-out (cubic-bezier(0.65, 0, 0.35, 1)); never linear for UI interaction transitions.
- Restrained scale & anchor origin: popovers, dropdowns, and modals never start from scale(0) — start from scale(0.95) + opacity: 0 with transform-origin aligned to the trigger.
- Compositor-only & interruptible: animate transform and opacity only; never write transition: all; never animate width/height/top/left (use grid-template-rows: 0fr -> 1fr or measured wrapper for dynamic height). Clear entrance transition-delay after mount.
- Pointer & reduced-motion hygiene: wrap all :hover rules inside @media (hover: hover) to prevent sticky hover on touch devices; honor prefers-reduced-motion: reduce with 3-tier contracts (reduce core motion, shut off decorative/3D, freeze glass).

## 2. Visual Hierarchy, Interface Craft & Edge-Case Resilience
- 3-tier foreground hierarchy: Primary (titles/data), Secondary (~65% contrast for descriptions), Muted (~45% for metadata); tight heading tracking (-0.02em to -0.03em), body line-height 1.5-1.65, readable prose width (55-70ch).
- Spatial rhythm & proximity (4/8px grid): inner group spacing stays tighter than outer group spacing (label-to-input 6-8px, field-to-field 16-20px, section-to-section 32-48px); generous card padding (16-24px).
- One primary CTA per view/dialog: secondary actions use ghost/outline/neutral styling; separate destructive actions visually instead of placing them flush with equal weight.
- Restrained surfaces & hairlines: neutral surfaces carry 90%+ of the viewport; reserve one accent for primary action/active/focus; prefer low-opacity hairlines (1px solid rgba(0,0,0,0.08) / ring-1 ring-black/5 on light; rgba(255,255,255,0.10) on dark) over harsh borders or nested cards.
- Forms & numbers: persistent left-aligned labels above inputs (never placeholder-only); anchor inline errors directly under fields; right-align numeric table columns with font-variant-numeric: tabular-nums.
- Break-UI protection: handle 30+ char strings (truncate / line-clamp paired with min-w-0 on flex/grid children), empty/loading/disabled/error/:focus-visible states, overflow scrolling, and >= 44x44px touch targets on mobile.

## 3. Anti-AI-Slop Floor
- Unless explicitly requested or required by brand tokens, never generate cliché purple-to-blue gradients, meaningless diffuse glow blobs (blur-3xl), gratuitous glassmorphism on plain cards, generic 3-column circular-icon filler grids, decorative badge/emoji clutter, or skipped heading levels (h1 -> h4).`;

const BASELINE_ZH = `# MotionKit · UI 工艺与动效工程默认宪法

适用于任意技术栈（React / Vue / Tailwind / Taro / 小程序 / Flutter / SwiftUI / 原生 Web）的日常前端底线：

## 1. 动效决策与物理手感
- 先决定要不要动：高频操作（打字、切 Tab、批量勾选、即时筛选）不做动画或 <= 100ms；低频状态切换（弹窗、抽屉、轻提示、删除反馈）才加 160–300ms 过渡。
- 时长阶梯：80ms 按压 -> 160ms 高频微交互上限 -> 240ms 默认入场/弹层 -> 380ms 面板/抽屉；常规 UI 交互不超过 400ms。
- 缓动铁律：入场与弹出必须使用 ease-out（推荐 cubic-bezier(0.22, 1, 0.36, 1)），严禁入场使用 ease-in；屏内位移使用 ease-in-out（cubic-bezier(0.65, 0, 0.35, 1)）；严禁对 UI 交互使用 linear（仅限持续旋转 Loading）。
- 克制的缩放与锚点：弹窗、下拉菜单、气泡严禁从 scale(0) 开始，应从 scale(0.95) + opacity: 0 过渡，并将 transform-origin 对齐触发元素。
- 仅合成层与可中断：优先只动画 transform 与 opacity；严禁 transition: all；禁止直接过渡 width/height/top/left（手风琴/动态高度改用 grid-template-rows: 0fr -> 1fr 或流体高度包裹层）；所有动画可中途打断，入场结束后清理 transition-delay。
- 指针与减弱动效卫生：所有 :hover 必须包在 @media (hover: hover) 内防止触屏粘滞；按三档契约响应 prefers-reduced-motion: reduce（核心动效减、装饰/3D 关、玻璃材质冻）。

## 2. 视觉层级、界面精细度与边界抗压
- 三档字色层级：主色（标题/核心数值）、次色（~65% 对比度正文说明）、弱色（~45% 辅助元信息）；大标题微收字距（-0.02em ~ -0.03em），正文行高 1.5–1.65，段落宽度控制在 55–70ch。
- 4/8px 空间节奏与亲密性：组内间距必须小于组间间距（标签与输入框 6–8px、字段间 16–20px、区块间 32–48px）；卡片保留 16–24px 呼吸内边距。
- 单屏唯一主按钮：每个页面、弹窗或工具栏最多一个高权重主 CTA；次操作走幽灵/线框态，危险操作在视觉上与主确认隔离，严禁等权紧挨。
- 克制底色与柔和分层：中性底色占 90%+，单强调色只给主按钮/激活/焦点；优先低透明描边（浅色 rgba(0,0,0,0.08) / ring-1 ring-black/5，深色 rgba(255,255,255,0.10)），避免生硬实线框与卡片套卡片。
- 表单与数据对齐：输入框保留上方左对齐持久化标签（不用输入即消失的 placeholder 替代）；校验报错紧贴对应字段不顶跳其他行；表格文字左对齐、数值右对齐并强制 font-variant-numeric: tabular-nums。
- 极端数据抗压（Break UI）：超长标题/用户名必须明确 truncate 或 line-clamp，且 Flex/Grid 子项截断必须配 min-w-0；必须补齐空态、加载态、禁用态、错误态与 :focus-visible；移动端触控热区 >= 44x44px。

## 3. 反 AI 模板味底线
- 除非明确要求或品牌规范指定，严禁紫蓝渐变背景、无意义弥散光斑（blur-3xl）、普通卡片滥用毛玻璃、千篇一律“三列圆图标+标题+两行废话”特性卡、装饰性徽章/Emoji 堆砌，以及跳级标题（如 h1 直跳 h4）。`;

export function getUiCraftBaseline(lang = 'en') {
  return String(lang || '').toLowerCase() === 'zh' ? BASELINE_ZH : BASELINE_EN;
}

export const LINT_RULES = {
  'no-transition-all': {
    severity: 'P1',
    en: 'Avoid `transition: all` / `transition-all`; explicitly transition compositor properties (`transform`, `opacity`) or `colors`.',
    zh: '避免使用 `transition: all` / `transition-all`，请显式指定 `transform`、`opacity` 或 `colors` 等属性。',
    fix_en: 'Replace with `transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out` (or Tailwind `transition-transform` / `transition-colors`).',
    fix_zh: '改为显式属性过渡，例如 `transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease-out`（或 Tailwind `transition-transform` / `transition-colors`）。',
  },
  'no-layout-transition': {
    severity: 'P1',
    en: 'Avoid transitioning layout properties (`width/height/top/left/margin/padding`); use `transform` or `grid-template-rows` instead.',
    zh: '禁止直接过渡布局属性（`width/height/top/left/margin/padding`），请改用 `transform` 或 `grid-template-rows`。',
    fix_en: 'Use `transform: translate3d(...)` / `scaleX(...)`, or `grid-template-rows: 0fr -> 1fr` with `min-height: 0` for height collapse.',
    fix_zh: '位移/进度改用 `transform: translate3d(...)` / `scaleX(...)`，折叠展开改用 `grid-template-rows: 0fr -> 1fr` 配内层 `min-height: 0`。',
  },
  'no-scale-zero': {
    severity: 'P1',
    en: 'Avoid starting modals/popovers from `scale(0)` / `scale-0`; start from `scale(0.95)` + `opacity: 0` anchored to the trigger.',
    zh: '弹窗与浮层避免从 `scale(0)` / `scale-0` 起步，应从 `scale(0.95)` + `opacity: 0` 并对齐触发锚点过渡。',
    fix_en: 'Start from `transform: scale(0.95); opacity: 0;` (Tailwind `scale-95 opacity-0`) and align `transform-origin` to the trigger.',
    fix_zh: '改为 `transform: scale(0.95); opacity: 0;`（Tailwind `scale-95 opacity-0`），并将 `transform-origin` 对齐触发元素。',
  },
  'no-ease-in-enter': {
    severity: 'P1',
    en: 'Avoid `ease-in` on non-exit UI animations; use `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) for entrances.',
    zh: '入场/交互动画不要使用 `ease-in`，应改用 `ease-out`（推荐 `cubic-bezier(0.22, 1, 0.36, 1)`）。',
    fix_en: 'Switch easing to `cubic-bezier(0.22, 1, 0.36, 1)` or Tailwind `ease-out`.',
    fix_zh: '改为 `cubic-bezier(0.22, 1, 0.36, 1)` 或 Tailwind `ease-out`。',
  },
  'no-linear-ui-motion': {
    severity: 'P1',
    en: 'Avoid `linear` / `ease-linear` on discrete UI transitions; linear motion feels robotic outside continuous spinners/progress.',
    zh: '常规 UI 状态切换不要使用 `linear` / `ease-linear`，线性速度显得机械生硬（仅限持续旋转或滚动跟手）。',
    fix_en: 'Use `cubic-bezier(0.22, 1, 0.36, 1)` (`ease-out`) for entrances or `cubic-bezier(0.65, 0, 0.35, 1)` (`ease-in-out`) for on-screen moves.',
    fix_zh: '入场/反馈改用 `cubic-bezier(0.22, 1, 0.36, 1)`（`ease-out`），屏内位移改用 `ease-in-out`。',
  },
  'no-unscoped-hover': {
    severity: 'P1',
    en: 'Wrap `:hover` rules inside `@media (hover: hover)` so touch devices do not suffer sticky hover states.',
    zh: '裸写的 `:hover` 在触屏（尤其 iOS）上会粘滞残留，请包裹在 `@media (hover: hover)` 内。',
    fix_en: 'Wrap the hover rule in `@media (hover: hover) { ... }`.',
    fix_zh: '将 `:hover` 规则包裹进 `@media (hover: hover) { ... }`。',
  },
  'no-outline-none': {
    severity: 'P1',
    en: 'Removing `outline` (`outline: none` / `outline-none`) without a visible `:focus-visible` indicator breaks keyboard navigation.',
    zh: '移除焦点轮廓（`outline: none` / `outline-none`）却未提供 `:focus-visible` 替代态，会破坏键盘导航可访问性。',
    fix_en: 'Add a clear `:focus-visible` ring (e.g. `focus-visible:ring-2 focus-visible:ring-offset-2` or `:focus-visible { outline: 2px solid ...; outline-offset: 2px; }`).',
    fix_zh: '补齐可见的 `:focus-visible` 焦点环（如 Tailwind `focus-visible:ring-2 focus-visible:ring-offset-2` 或 CSS `:focus-visible { outline: 2px solid ...; outline-offset: 2px; }`）。',
  },
  'require-reduced-motion': {
    severity: 'P0',
    en: 'File defines motion/animations without `prefers-reduced-motion` (or `motion-reduce:`) fallback.',
    zh: '文件定义了动效/动画，但缺少 `prefers-reduced-motion`（或 `motion-reduce:`）降级处理。',
    fix_en: 'Add `@media (prefers-reduced-motion: reduce) { ... }` (or Tailwind `motion-reduce:transition-none` / `motion-reduce:animate-none`).',
    fix_zh: '补充 `@media (prefers-reduced-motion: reduce) { ... }`（或 Tailwind `motion-reduce:transition-none` / `motion-reduce:animate-none`）。',
  },
  'max-ui-duration': {
    severity: 'P2',
    en: 'Routine UI transition exceeds 450ms; keep micro-interactions 150-200ms and panels/modals 200-380ms.',
    zh: '常规 UI `transition` 时长超过 450ms；微交互建议 150–200ms，弹窗/抽屉建议 200–380ms。',
    fix_en: 'Tighten duration to 160–240ms for controls/popovers or <= 380ms for panels/drawers.',
    fix_zh: '将时长压缩到控件/浮层 160–240ms、面板/抽屉不超过 380ms。',
  },
  'truncate-needs-min-w-0': {
    severity: 'P1',
    en: 'Flex/grid item uses `truncate` / `text-ellipsis` without `min-w-0`, which silently breaks text truncation.',
    zh: 'Flex/Grid 子项使用了 `truncate` / `text-ellipsis` 但缺少 `min-w-0`，会导致截断静默失效。',
    fix_en: 'Add `min-w-0` (`min-width: 0`) on the flex/grid child so ellipsis truncation actually activates.',
    fix_zh: '在对应的 Flex/Grid 子项上补上 `min-w-0`（`min-width: 0`），避免超长文本撑破容器。',
  },
  'no-will-change-abuse': {
    severity: 'P2',
    en: 'Avoid `will-change: all`, layout properties in `will-change`, or listing 4+ properties permanently (wastes GPU memory).',
    zh: '避免使用 `will-change: all`、对布局属性设 `will-change` 或同时常驻 4 个以上属性（浪费显存）。',
    fix_en: 'Restrict `will-change` to `transform` / `opacity` only during active motion and reset to `auto` when settled.',
    fix_zh: '仅在运动瞬间限定 `will-change: transform` / `opacity`，静止后恢复 `auto`。',
  },
  'anti-slop-patterns': {
    severity: 'P2',
    en: 'Detected generic AI-slop pattern (cliché purple-blue gradient, decorative blur-3xl glow blob, or skipped heading level).',
    zh: '检测到典型 AI 廉价模板套路（紫蓝渐变、装饰性 blur-3xl 光斑或跳级标题层级）。',
    fix_en: 'Use neutral surfaces with a restrained single accent, remove decorative glow blobs, and keep heading levels sequential (h1 -> h2 -> h3).',
    fix_zh: '改用中性底色配克制的单一强调色，移除无意义装饰光斑，并保持标题层级连续（h1 -> h2 -> h3）。',
  },
  'no-motion-layout-prop': {
    severity: 'P1',
    en: 'Avoid animating layout properties (`width/height/top/left/margin/padding`) in Motion props (`animate`/`whileHover`/`whileTap`); animate `transform`/`opacity` or use `grid-template-rows: 0fr -> 1fr`.',
    zh: '避免在 Motion 动效属性（`animate`/`whileHover`/`whileTap`）中直接动画布局属性（`width/height/top/left/margin/padding`），请改用 `transform`/`opacity` 或 `grid-template-rows: 0fr -> 1fr`。',
    fix_en: 'Replace layout property animation with `scale` / `x` / `y` / `opacity` (compositor-only), or CSS Grid `0fr -> 1fr` for height.',
    fix_zh: '将布局属性动画替换为合成层 `scale` / `x` / `y` / `opacity`，或用 CSS Grid `0fr -> 1fr` 实现高度展开。',
  },
  'no-div-click': {
    severity: 'P1',
    en: 'Clickable `<div>` or `<span>` without `role` and `tabIndex` is unreachable via keyboard and invisible to screen readers.',
    zh: '给 `<div>` / `<span>` 绑定点击事件却缺少 `role` 与 `tabIndex`，会导致键盘无法聚焦、读屏器无法识别。',
    fix_en: 'Use a native `<button type="button">` (recommended), or add `role="button"` + `tabIndex={0}` + keyboard Enter/Space handler.',
    fix_zh: '优先改用原生 `<button type="button">`，或补齐 `role="button"` + `tabIndex={0}` 与键盘回车/空格处理。',
  },
  'require-icon-button-label': {
    severity: 'P0',
    en: 'Icon-only `<button>` lacks an accessible label (`aria-label`, `aria-labelledby`, `title`, or `.sr-only` text).',
    zh: '纯图标 `<button>` 缺少可访问名称（`aria-label`、`aria-labelledby`、`title` 或 `.sr-only` 隐藏文本）。',
    fix_en: 'Add a descriptive `aria-label="..."` on the `<button>` or include `<span className="sr-only">...</span>`.',
    fix_zh: '在 `<button>` 上补充语义清晰的 `aria-label="..."` 或内置 `<span className="sr-only">...</span>`。',
  },
  'no-small-touch-target': {
    severity: 'P2',
    en: 'Interactive button/link uses a sub-44px hit box (`size-4..9` / `w-6 h-6`) without compensatory padding or `min-h-[44px]`, making touch tapping error-prone.',
    zh: '可交互按钮/链接尺寸过小（如 `size-4..9` / `w-6 h-6`）且缺少内边距或 `min-h-[44px]` 补偿，触屏极易误触。',
    fix_en: 'Expand hit area to >= 44x44px (e.g. `min-h-11 min-w-11` / `p-2.5` or pseudo-element hit slop on mobile).',
    fix_zh: '将触控热区扩至 >= 44×44px（例如补 `min-h-11 min-w-11` / `p-2.5` 或移动端透明伪元素热区）。',
  },
  'no-touchmove-setdata': {
    severity: 'P0',
    en: 'Calling `setData` or React `setState` directly inside a `touchmove` handler causes frame drops and bridge congestion during drag gestures.',
    zh: '在 `touchmove` 回调里直接高频调用 `setData` 或 React `setState`，会在拖拽手势期间引发通信拥堵与严重掉帧。',
    fix_en: 'Drive drag offsets directly via CSS custom properties (`el.style.setProperty`), WXS, or Skyline worklets; commit state only on `touchend`/`touchcancel`.',
    fix_zh: '拖拽过程改用 CSS 变量（`style.setProperty`）、WXS 或 Skyline Worklet 驱动位移，仅在 `touchend`/`touchcancel` 落定状态。',
  },
  'miniprogram-safe-area': {
    severity: 'P2',
    en: 'Fixed bottom bar in Mini Program stylesheet (`.wxss`/`.acss` or `rpx`) lacks `env(safe-area-inset-bottom)` clearance for home-indicator devices.',
    zh: '小程序样式（`.wxss`/`.acss` 或 `rpx`）中固定吸底元素（`position: fixed; bottom: 0`）未预留 `env(safe-area-inset-bottom)` 底部安全区。',
    fix_en: 'Add `padding-bottom: calc(12px + env(safe-area-inset-bottom));` (or `constant(safe-area-inset-bottom)` fallback).',
    fix_zh: '补充 `padding-bottom: calc(12px + env(safe-area-inset-bottom));` 适配全面屏底部安全区。',
  },
};

export const SUPPORTED_EXTENSIONS = new Set([
  '.css',
  '.scss',
  '.less',
  '.wxss',
  '.acss',
  '.html',
  '.htm',
  '.vue',
  '.jsx',
  '.tsx',
  '.svelte',
]);

const EXIT_HINT_RE = /\b(?:leave|exit|close|closing|out|hide|collapse|dismiss)\b|is-closing/i;
const CONTINUOUS_MOTION_HINT_RE = /progress|spin|spinner|marquee|ticker|scrub|dock|scroll|track|bar|loader|ring|wave|orbit|tunnel/i;

function blankPreserveNewlines(str) {
  return str.replace(/[^\r\n]/g, ' ');
}

/**
 * Strip CSS / HTML / JS comments while preserving exact line & column positions.
 */
export function stripCommentsPreserveLines(code, isCss = false) {
  let out = '';
  let i = 0;
  const n = code.length;
  let quote = null;

  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];

    if (quote) {
      out += ch;
      if (ch === '\\' && i + 1 < n) {
        out += next;
        i += 2;
        continue;
      }
      if (ch === quote) quote = null;
      i++;
      continue;
    }

    if (ch === '"' || ch === "'" || (!isCss && ch === '`')) {
      quote = ch;
      out += ch;
      i++;
      continue;
    }

    // Block comment /* ... */
    if (ch === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2);
      const stop = end === -1 ? n : end + 2;
      out += blankPreserveNewlines(code.slice(i, stop));
      i = stop;
      continue;
    }

    // HTML comment <!-- ... -->
    if (!isCss && ch === '<' && code.startsWith('<!--', i)) {
      const end = code.indexOf('-->', i + 4);
      const stop = end === -1 ? n : end + 3;
      out += blankPreserveNewlines(code.slice(i, stop));
      i = stop;
      continue;
    }

    // Single-line JS/SCSS comment // ... (avoid stripping URLs like https://)
    if (ch === '/' && next === '/' && (i === 0 || !/[A-Za-z0-9_:]/.test(code[i - 1]))) {
      const end = code.indexOf('\n', i + 2);
      const stop = end === -1 ? n : end;
      out += blankPreserveNewlines(code.slice(i, stop));
      i = stop;
      continue;
    }

    out += ch;
    i++;
  }

  return out;
}

function indexToLine(text, idx) {
  let line = 1;
  for (let i = 0; i < idx && i < text.length; i++) {
    if (text[i] === '\n') line++;
  }
  return line;
}

function isSuppressed(rawLines, lineNum, ruleId) {
  const candidates = [rawLines[lineNum - 1] || '', rawLines[lineNum - 2] || ''];
  for (const text of candidates) {
    const m = text.match(/(?:motion-kit-ignore|mk-lint-ignore)(?:\s+([a-z0-9-,\s]+))?/i);
    if (!m) continue;
    const spec = (m[1] || '').trim();
    if (!spec) return true;
    const ids = spec.split(/[,\s]+/).filter(Boolean);
    if (ids.includes(ruleId)) return true;
  }
  return false;
}

function parseDurationToMs(numStr, unit) {
  const val = Number(numStr);
  if (!Number.isFinite(val)) return 0;
  return unit.toLowerCase() === 's' ? val * 1000 : val;
}

function splitTopLevelCommas(str) {
  const parts = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '(') depth++;
    else if (ch === ')' && depth > 0) depth--;
    if (ch === ',' && depth === 0) {
      parts.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur) parts.push(cur);
  return parts;
}

function detectMode(filename, code) {
  const ext = (filename || '').toLowerCase().match(/\.[a-z0-9]+$/)?.[0] || '';
  if (ext === '.css' || ext === '.scss' || ext === '.less' || ext === '.wxss' || ext === '.acss') return 'css';
  if (ext === '.vue' || ext === '.html' || ext === '.htm' || ext === '.svelte') return 'html-sfc';
  if (ext === '.jsx' || ext === '.tsx' || ext === '.js' || ext === '.ts') return 'jsx';
  // Heuristic when no filename is passed (e.g. MCP snippet)
  if (/<style[\s>]/i.test(code)) return 'html-sfc';
  if (/<[a-zA-Z][\w-]*[\s/>]/.test(code) || /\bclassName\s*=/.test(code)) return 'jsx';
  return 'css';
}

function extractStyleBlocks(code) {
  const blocks = [];
  const re = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let m;
  while ((m = re.exec(code)) !== null) {
    const openEnd = code.indexOf('>', m.index) + 1;
    const lineOffset = indexToLine(code, openEnd) - 1;
    blocks.push({ css: m[1], lineOffset });
  }
  return blocks;
}

function lintCssBlock(cssRaw, lineOffset, rawLines, fullFileHasReducedMotion, fullFileHasFocusVisible, addFinding, { isMiniProgram = false, hasSafeArea = false } = {}) {
  const css = stripCommentsPreserveLines(cssRaw, true);

  let hasMotion = false;
  let firstMotionLine = 0;
  let hasKeyframesOrAnim = false;
  const miniProgramContext = isMiniProgram || /\brpx\b/i.test(css);

  // 1. Brace-tracking scan for unscoped :hover and enclosing selector context
  const stack = [];
  let buf = '';
  let bufStart = 0;
  let quote = null;

  const inspectDecl = (declText, declStartIdx) => {
    const decl = declText.trim();
    if (!decl) return;
    const colonIdx = decl.indexOf(':');
    if (colonIdx <= 0) return;
    const prop = decl.slice(0, colonIdx).trim().toLowerCase();
    const val = decl.slice(colonIdx + 1).trim();
    const line = lineOffset + indexToLine(css, declStartIdx + Math.max(0, declText.indexOf(decl[0])));
    const enclosing = stack.map((s) => s.prelude).join(' ');
    const currentRule = stack[stack.length - 1];

    if (currentRule && currentRule.type === 'rule') {
      if (prop === 'position' && /^fixed\b/i.test(val)) {
        currentRule.hasFixed = true;
      }
      if (prop === 'bottom' && /^0(?:px|rpx|rem|em)?(?:\s*!important)?$/i.test(val)) {
        currentRule.hasBottomZero = true;
        currentRule.bottomLine = line;
      }
    }

    // Track motion presence for reduced-motion check
    if ((prop === 'transition' || prop === 'animation') && !/^none\b/i.test(val)) {
      hasMotion = true;
      if (prop === 'animation') hasKeyframesOrAnim = true;
      if (!firstMotionLine) firstMotionLine = line;
    }

    // Rule: no-transition-all
    if ((prop === 'transition' || prop === 'transition-property') && /(?<![-\w])all(?![-\w])/i.test(val)) {
      addFinding('no-transition-all', line, `${prop}: ${val}`);
    }

    // Rule: no-layout-transition
    if (
      (prop === 'transition' || prop === 'transition-property') &&
      /(?<![-\w])(?:width|height|max-height|top|left|right|bottom|margin|margin-(?:top|right|bottom|left)|padding|padding-(?:top|right|bottom|left))(?![-\w])/i.test(val)
    ) {
      addFinding('no-layout-transition', line, `${prop}: ${val}`);
    }

    // Rule: max-ui-duration (only transition / transition-duration, first time per top-level segment = duration, not delay)
    if (prop === 'transition' || prop === 'transition-duration') {
      const segments = splitTopLevelCommas(val);
      for (const seg of segments) {
        // Strip function calls like cubic-bezier(...) / var(...) before reading raw duration literal
        const cleaned = seg.replace(/[a-zA-Z_-]+\([^)]*\)/g, ' ');
        const durMatch = cleaned.match(/(\d+(?:\.\d+)?)(ms|s)\b/i);
        if (!durMatch) continue;
        const ms = parseDurationToMs(durMatch[1], durMatch[2]);
        if (ms > 450) {
          addFinding('max-ui-duration', line, `${prop}: ${val} (${Math.round(ms)}ms)`);
          break;
        }
      }
    }

    // Rule: no-ease-in-enter
    if (
      (prop === 'transition' || prop === 'transition-timing-function' || prop === 'animation' || prop === 'animation-timing-function') &&
      /\bease-in\b(?!-out)/i.test(val) &&
      !EXIT_HINT_RE.test(enclosing) &&
      !EXIT_HINT_RE.test(val)
    ) {
      addFinding('no-ease-in-enter', line, `${prop}: ${val}`);
    }

    // Rule: no-linear-ui-motion (bare `linear` on UI transition; ignores CSS `linear(...)` spring functions and <=80ms pointer tracking)
    if (
      (prop === 'transition' || prop === 'transition-timing-function') &&
      /(?<![-\w])linear(?![-\w(])/i.test(val) &&
      !CONTINUOUS_MOTION_HINT_RE.test(enclosing)
    ) {
      const cleaned = val.replace(/[a-zA-Z_-]+\([^)]*\)/g, ' ');
      const durMatch = cleaned.match(/(\d+(?:\.\d+)?)(ms|s)\b/i);
      const ms = durMatch ? parseDurationToMs(durMatch[1], durMatch[2]) : Infinity;
      if (ms > 80) {
        addFinding('no-linear-ui-motion', line, `${prop}: ${val}`);
      }
    }

    // Rule: no-outline-none (outline: none / 0 without :focus-visible replacement in file)
    if (
      prop === 'outline' &&
      /^(?:none|0(?:px)?)(?:\s*!important)?$/i.test(val) &&
      !/:focus:not\(:focus-visible\)/i.test(enclosing) &&
      !fullFileHasFocusVisible
    ) {
      addFinding('no-outline-none', line, `${prop}: ${val}`);
    }

    // Rule: no-will-change-abuse (will-change: all, layout properties, or 4+ properties permanently)
    if (prop === 'will-change') {
      const props = val.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      const hasBadProp = props.some((p) =>
        /^(?:all|width|height|top|left|right|bottom|margin|padding|box-shadow)$/.test(p),
      );
      if (hasBadProp || props.length >= 4) {
        addFinding('no-will-change-abuse', line, `${prop}: ${val}`);
      }
    }

    // Rule: no-scale-zero (uniform scale(0) only — ignores scaleX(0)/scaleY(0))
    if (
      (prop === 'transform' || prop === 'scale') &&
      /(?<![a-zA-Z-])scale\s*\(\s*0(?:\.0+)?(?:\s*,\s*0(?:\.0+)?)?\s*\)|^0(?:\.0+)?(?:\s+0(?:\.0+)?)?$/i.test(val) &&
      !/ripple|confetti|dot|bar|progress|spark/i.test(enclosing)
    ) {
      addFinding('no-scale-zero', line, `${prop}: ${val}`);
    }

    // Rule: anti-slop-patterns (cliché purple-blue CSS gradient)
    if (
      (prop === 'background' || prop === 'background-image') &&
      /linear-gradient\([^)]*(?:#(?:6366f1|7c3aed|8b5cf6|a855f7|9333ea)[^)]*#(?:3b82f6|06b6d4|2563eb|ec4899)|#(?:3b82f6|2563eb)[^)]*#(?:6366f1|7c3aed|8b5cf6|a855f7|9333ea)|purple[^)]*blue|blue[^)]*purple)/i.test(val)
    ) {
      addFinding('anti-slop-patterns', line, `${prop}: ${val.slice(0, 80)}`);
    }
  };

  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (quote) {
      if (ch === '\\' && i + 1 < css.length) {
        buf += ch + css[i + 1];
        i++;
        continue;
      }
      if (ch === quote) quote = null;
      buf += ch;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      buf += ch;
      continue;
    }

    if (ch === '{') {
      const prelude = buf.trim();
      const lower = prelude.toLowerCase();
      if (lower.startsWith('@media')) {
        const isHoverSafe =
          /\(\s*(?:any-)?hover\s*:\s*hover\s*\)/i.test(prelude) ||
          /\(\s*prefers-reduced-motion\b/i.test(prelude);
        stack.push({ type: isHoverSafe ? 'media-hover' : 'media', prelude });
      } else if (lower.startsWith('@keyframes') || lower.startsWith('@-webkit-keyframes')) {
        hasKeyframesOrAnim = true;
        hasMotion = true;
        if (!firstMotionLine) firstMotionLine = lineOffset + indexToLine(css, bufStart);
        stack.push({ type: 'keyframes', prelude });
      } else if (lower.startsWith('@')) {
        stack.push({ type: 'at', prelude });
      } else {
        const inHoverMedia = stack.some((s) => s.type === 'media-hover');
        const hoverMatch = prelude.match(/:hover\b/i);
        if (hoverMatch && !inHoverMedia) {
          const absIdx = bufStart + buf.indexOf(hoverMatch[0]);
          const line = lineOffset + indexToLine(css, absIdx);
          addFinding('no-unscoped-hover', line, prelude.slice(0, 80));
        }
        stack.push({ type: 'rule', prelude });
      }
      buf = '';
      bufStart = i + 1;
    } else if (ch === '}') {
      const top = stack[stack.length - 1];
      if (top && (top.type === 'rule' || top.type === 'keyframes')) {
        inspectDecl(buf, bufStart);
      }
      if (top && top.type === 'rule' && miniProgramContext && !hasSafeArea && top.hasFixed && top.hasBottomZero) {
        addFinding('miniprogram-safe-area', top.bottomLine || lineOffset + indexToLine(css, bufStart), `${top.prelude.slice(0, 48)} { position: fixed; bottom: 0; }`);
      }
      stack.pop();
      buf = '';
      bufStart = i + 1;
    } else if (ch === ';') {
      inspectDecl(buf, bufStart);
      buf = '';
      bufStart = i + 1;
    } else {
      if (!buf && /\s/.test(ch)) {
        bufStart = i + 1;
      } else {
        buf += ch;
      }
    }
  }

  return { hasMotion, firstMotionLine, hasKeyframesOrAnim, fullFileHasReducedMotion };
}

const LAYOUT_ANIM_PROPS_RE = /\b(?:width|height|maxHeight|max-height|top|left|right|bottom|margin|marginTop|marginRight|marginBottom|marginLeft|padding|paddingTop|paddingRight|paddingBottom|paddingLeft)\b/;
const MOTION_PROP_RE = /\b(?:animate|whileHover|whileTap|initial|exit)\s*=\s*\{\{/g;
const JSX_STYLE_PROP_RE = /\bstyle\s*=\s*\{\{/g;
const DYNAMIC_CLASS_ATTR_RE = /\b(?:class|className|:class|v-bind:class)\s*=\s*/g;
const CVA_CALL_RE = /\b(?:cva|tv)\s*\(/g;

function findBalancedDelimiter(str, openIdx, openCh, closeCh) {
  let depth = 0;
  let quote = null;
  for (let i = openIdx; i < str.length; i++) {
    const ch = str[i];
    if (quote) {
      if (ch === '\\') { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === openCh) depth++;
    else if (ch === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function extractStringLiterals(expr, baseOffset, fullText) {
  const literals = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      const start = i + 1;
      let val = '';
      i++;
      while (i < expr.length) {
        const c = expr[i];
        if (c === '\\' && i + 1 < expr.length) {
          val += c + expr[i + 1];
          i += 2;
          continue;
        }
        if (q === '`' && c === '$' && expr[i + 1] === '{') {
          if (val.trim()) literals.push({ text: val, line: indexToLine(fullText, baseOffset + start) });
          val = '';
          const closeBrace = findBalancedDelimiter(expr, i + 1, '{', '}');
          if (closeBrace === -1) break;
          // Also scan inside template interpolation for nested strings (e.g. ternaries)
          literals.push(...extractStringLiterals(expr.slice(i + 2, closeBrace), baseOffset + i + 2, fullText));
          i = closeBrace + 1;
          continue;
        }
        if (c === q) {
          i++;
          break;
        }
        val += c;
        i++;
      }
      if (val.trim()) literals.push({ text: val, line: indexToLine(fullText, baseOffset + start) });
      continue;
    }
    i++;
  }
  return literals;
}

/**
 * Scan HTML/JSX/Vue opening tags while respecting quoted strings and JSX `{...}` expressions
 * so `>` inside `onClick={() => ...}` never breaks tag boundary detection.
 */
function scanOpenTags(markup) {
  const tags = [];
  let i = 0;
  while (i < markup.length) {
    if (markup[i] !== '<') { i++; continue; }
    const next = markup[i + 1];
    if (!next || !/[a-zA-Z]/.test(next)) { i++; continue; }
    let j = i + 1;
    while (j < markup.length && /[a-zA-Z0-9_.:-]/.test(markup[j])) j++;
    const tagName = markup.slice(i + 1, j);
    let quote = null;
    let braceDepth = 0;
    let k = j;
    while (k < markup.length) {
      const ch = markup[k];
      if (quote) {
        if (ch === '\\') { k += 2; continue; }
        if (ch === quote) quote = null;
        k++;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        quote = ch;
        k++;
        continue;
      }
      if (ch === '{') {
        braceDepth++;
        k++;
        continue;
      }
      if (ch === '}' && braceDepth > 0) {
        braceDepth--;
        k++;
        continue;
      }
      if (ch === '>' && braceDepth === 0) {
        const raw = markup.slice(i, k + 1);
        const selfClosing = /\/\s*>$/.test(raw);
        tags.push({
          tagName,
          tagLower: tagName.toLowerCase(),
          start: i,
          end: k + 1,
          raw,
          selfClosing,
          line: indexToLine(markup, i),
        });
        break;
      }
      k++;
    }
    i = k + 1;
  }
  return tags;
}

function collectClassStringsInSegment(seg, baseOffset, fullText) {
  const results = [];
  const staticRe = /\b(?:class|className)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m;
  while ((m = staticRe.exec(seg)) !== null) {
    results.push(m[1] ?? m[2] ?? '');
  }
  const dynRe = /\b(?:className|:class|v-bind:class)\s*=\s*\{/g;
  while ((m = dynRe.exec(seg)) !== null) {
    const openIdx = m.index + m[0].length - 1;
    const closeIdx = findBalancedDelimiter(seg, openIdx, '{', '}');
    if (closeIdx !== -1) {
      const lits = extractStringLiterals(seg.slice(openIdx + 1, closeIdx), baseOffset + openIdx + 1, fullText);
      for (const l of lits) results.push(l.text);
    }
  }
  return results.join(' ');
}

function lintMarkup(codeRaw, rawLines, addFinding) {
  const code = stripCommentsPreserveLines(codeRaw, false);
  // Remove <style> and <script> blocks in HTML/Vue/Svelte SFCs so embedded CSS/JS strings aren't scanned as markup
  const markup = code
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (m) => blankPreserveNewlines(m))
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (m) => blankPreserveNewlines(m));

  let firstTailwindAnimLine = 0;

  const inspectClassTokens = (cls, line, { checkCombined = true } = {}) => {
    if (!cls || !cls.trim()) return;
    if (/\btransition-all\b/.test(cls)) {
      addFinding('no-transition-all', line, 'transition-all');
    }
    if (/\bscale-0\b/.test(cls) && !/ripple|confetti|dot|bar|progress|spark/i.test(cls)) {
      addFinding('no-scale-zero', line, 'scale-0');
    }
    if (/\bease-in\b(?!-out)/.test(cls) && !EXIT_HINT_RE.test(cls) && !EXIT_HINT_RE.test(rawLines[line - 1] || '')) {
      addFinding('no-ease-in-enter', line, 'ease-in');
    }
    if (/\bease-linear\b/.test(cls) && !/\banimate-/.test(cls) && !CONTINUOUS_MOTION_HINT_RE.test(cls)) {
      addFinding('no-linear-ui-motion', line, 'ease-linear');
    }
    const durMatch = cls.match(/\bduration-(?:(500|700|1000)|\[(\d+(?:\.\d+)?)(ms|s)\])\b/);
    if (durMatch && !/\banimate-/.test(cls)) {
      const ms = durMatch[1] ? Number(durMatch[1]) : parseDurationToMs(durMatch[2], durMatch[3]);
      if (ms > 450) {
        addFinding('max-ui-duration', line, `${durMatch[0]} (${Math.round(ms)}ms)`);
      }
    }
    if (checkCombined) {
      if (/(?:^|\s)(?:focus:)?outline-none(?=\s|$)/.test(cls) && !/\bfocus-visible:(?:ring|outline|border|shadow)/.test(cls)) {
        addFinding('no-outline-none', line, 'outline-none without focus-visible:');
      }
      if (/(?:\btruncate\b|\btext-ellipsis\b)/.test(cls) && /(?:\bflex-1\b|\bflex-auto\b|\bgrow\b|\bflex-grow\b)/.test(cls) && !/\bmin-w-0\b/.test(cls)) {
        addFinding('truncate-needs-min-w-0', line, cls.slice(0, 80));
      }
    }
    if (
      /(?:\bfrom-(?:purple|violet|indigo)-\d+\b[^"'`]*\b(?:to-(?:blue|cyan|pink)-\d+|via-purple-\d+)\b|\bfrom-(?:blue|cyan)-\d+\b[^"'`]*\bto-(?:purple|violet|indigo)-\d+\b)/.test(cls)
    ) {
      addFinding('anti-slop-patterns', line, 'purple/indigo-to-blue gradient');
    }
    if (/\bblur-3xl\b/.test(cls) && /\brounded-full\b/.test(cls) && /(?:\bpointer-events-none\b|\babsolute\b)/.test(cls)) {
      addFinding('anti-slop-patterns', line, 'decorative blur-3xl glow blob');
    }
    if (!firstTailwindAnimLine && /\banimate-(?:bounce|ping|pulse|spin|\[)/.test(cls)) {
      firstTailwindAnimLine = line;
    }
  };

  // 1. Scan static & dynamic class / className / :class attributes
  let m;
  DYNAMIC_CLASS_ATTR_RE.lastIndex = 0;
  while ((m = DYNAMIC_CLASS_ATTR_RE.exec(markup)) !== null) {
    const eqEnd = m.index + m[0].length;
    const ch = markup[eqEnd];
    const line = indexToLine(markup, m.index);
    if (ch === '"' || ch === "'") {
      let end = eqEnd + 1;
      while (end < markup.length && markup[end] !== ch) {
        if (markup[end] === '\\') end += 2;
        else end++;
      }
      const cls = markup.slice(eqEnd + 1, end);
      inspectClassTokens(cls, line, { checkCombined: true });
      DYNAMIC_CLASS_ATTR_RE.lastIndex = end + 1;
    } else if (ch === '{') {
      const closeIdx = findBalancedDelimiter(markup, eqEnd, '{', '}');
      if (closeIdx !== -1) {
        const inner = markup.slice(eqEnd + 1, closeIdx);
        const lits = extractStringLiterals(inner, eqEnd + 1, markup);
        for (const lit of lits) {
          inspectClassTokens(lit.text, lit.line, { checkCombined: false });
        }
        const combined = lits.map((l) => l.text).join(' ');
        if (/(?:^|\s)(?:focus:)?outline-none(?=\s|$)/.test(combined) && !/\bfocus-visible:(?:ring|outline|border|shadow)/.test(combined)) {
          const outlineLit = lits.find((l) => /(?:^|\s)(?:focus:)?outline-none(?=\s|$)/.test(l.text));
          addFinding('no-outline-none', outlineLit ? outlineLit.line : line, 'outline-none without focus-visible:');
        }
        if (/(?:\btruncate\b|\btext-ellipsis\b)/.test(combined) && /(?:\bflex-1\b|\bflex-auto\b|\bgrow\b|\bflex-grow\b)/.test(combined) && !/\bmin-w-0\b/.test(combined)) {
          addFinding('truncate-needs-min-w-0', line, combined.slice(0, 80));
        }
        DYNAMIC_CLASS_ATTR_RE.lastIndex = closeIdx + 1;
      }
    }
  }

  // 1b. Scan cva(...) / tv(...) definitions across full code (excluding <style>)
  const nonStyleCode = code.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (s) => blankPreserveNewlines(s));
  CVA_CALL_RE.lastIndex = 0;
  while ((m = CVA_CALL_RE.exec(nonStyleCode)) !== null) {
    const openParen = m.index + m[0].length - 1;
    const closeParen = findBalancedDelimiter(nonStyleCode, openParen, '(', ')');
    if (closeParen !== -1) {
      const inner = nonStyleCode.slice(openParen + 1, closeParen);
      const lits = extractStringLiterals(inner, openParen + 1, nonStyleCode);
      for (const lit of lits) {
        inspectClassTokens(lit.text, lit.line, { checkCombined: true });
      }
      CVA_CALL_RE.lastIndex = closeParen + 1;
    }
  }

  // 2. Scan Framer Motion / Motion layout props (animate={{ height: ... }} etc.)
  MOTION_PROP_RE.lastIndex = 0;
  while ((m = MOTION_PROP_RE.exec(markup)) !== null) {
    const braceStart = m.index + m[0].length - 1;
    const braceEnd = findBalancedDelimiter(markup, braceStart, '{', '}');
    if (braceEnd === -1) continue;
    const objBody = markup.slice(braceStart + 1, braceEnd);
    const propMatch = objBody.match(LAYOUT_ANIM_PROPS_RE);
    if (propMatch) {
      const propLine = indexToLine(markup, braceStart + 1 + propMatch.index);
      addFinding('no-motion-layout-prop', propLine, `${m[0].split('=')[0].trim()}={{ ${propMatch[0]}: ... }}`);
    }
  }

  // 2b. Scan JSX inline style={{ transition: ... }}
  JSX_STYLE_PROP_RE.lastIndex = 0;
  while ((m = JSX_STYLE_PROP_RE.exec(markup)) !== null) {
    const braceStart = m.index + m[0].length - 1;
    const braceEnd = findBalancedDelimiter(markup, braceStart, '{', '}');
    if (braceEnd === -1) continue;
    const objBody = markup.slice(braceStart + 1, braceEnd);
    const transMatch = objBody.match(/\btransition(?:Property)?\s*:\s*(['"`])([^'"`]+)\1/i);
    if (transMatch) {
      const val = transMatch[2];
      const line = indexToLine(markup, braceStart + 1 + transMatch.index);
      if (/(?<![-\w])all(?![-\w])/i.test(val)) {
        addFinding('no-transition-all', line, `style transition: ${val}`);
      }
      if (/(?<![-\w])(?:width|height|max-height|top|left|right|bottom|margin|padding)(?![-\w])/i.test(val)) {
        addFinding('no-layout-transition', line, `style transition: ${val}`);
      }
      if (/\bease-in\b(?!-out)/i.test(val) && !EXIT_HINT_RE.test(val)) {
        addFinding('no-ease-in-enter', line, `style transition: ${val}`);
      }
      if (/(?<![-\w])linear(?![-\w(])/i.test(val) && !CONTINUOUS_MOTION_HINT_RE.test(val)) {
        const dur = val.match(/(\d+(?:\.\d+)?)(ms|s)\b/i);
        const ms = dur ? parseDurationToMs(dur[1], dur[2]) : Infinity;
        if (ms > 80) addFinding('no-linear-ui-motion', line, `style transition: ${val}`);
      }
    }
  }

  // 3. Scan opening tags for a11y & touch targets (no-div-click, require-icon-button-label, no-small-touch-target)
  const tags = scanOpenTags(markup);
  for (let idx = 0; idx < tags.length; idx++) {
    const tag = tags[idx];
    const attrs = tag.raw;

    // Rule: no-div-click
    if (
      (tag.tagLower === 'div' || tag.tagLower === 'span') &&
      /(?:\bonClick|@click|v-on:click)\s*=/.test(attrs) &&
      !/\brole\s*=/.test(attrs) &&
      !/\btab[Ii]ndex\s*=/.test(attrs) &&
      !/\baria-hidden\s*=\s*(?:"true"|'true'|\{\s*true\s*\})/.test(attrs)
    ) {
      addFinding('no-div-click', tag.line, `<${tag.tagName} onClick=...>`);
    }

    // Rule: no-small-touch-target
    const isInteractiveTag = tag.tagLower === 'button' || tag.tagLower === 'a' || /\brole\s*=\s*(?:"button"|'button')/.test(attrs);
    if (isInteractiveTag) {
      const cls = collectClassStringsInSegment(attrs, tag.start, markup);
      if (cls) {
        const hasTinyBox =
          /\bsize-(?:[1-9]|\[(?:1\d|2\d|3[0-9])px\])\b/.test(cls) ||
          (/\bw-(?:[1-9]|\[(?:1\d|2\d|3[0-9])px\])\b/.test(cls) && /\bh-(?:[1-9]|\[(?:1\d|2\d|3[0-9])px\])\b/.test(cls));
        const hasCompensation =
          /\b(?:min-h-1[12]|min-w-1[12]|min-h-\[4[4-9]px\]|min-w-\[4[4-9]px\]|p-[2-9]|p-\[|px-[3-9]|py-[2-9])\b/.test(cls);
        if (hasTinyBox && !hasCompensation) {
          addFinding('no-small-touch-target', tag.line, `<${tag.tagName} class="${cls.slice(0, 60)}">`);
        }
      }
    }

    // Rule: require-icon-button-label
    if (tag.tagLower === 'button' && !tag.selfClosing) {
      const hasAccessibleAttr = /\b(?:aria-label|aria-labelledby|title)\s*=/.test(attrs);
      if (!hasAccessibleAttr) {
        const closeSearch = markup.slice(tag.end);
        const closeMatch = closeSearch.match(/<\/button\s*>/i);
        if (closeMatch) {
          const inner = closeSearch.slice(0, closeMatch.index);
          // Skip nested buttons to avoid misreading outer wrapper buttons
          if (!/<button\b/i.test(inner)) {
            const hasSrOnly = /\bsr-only\b|\baria-label\s*=/.test(inner);
            const hasIcon = /<svg\b|<[A-Z][A-Za-z0-9]*Icon\b|<Icon\b|\blucide-/.test(inner);
            if (hasIcon && !hasSrOnly) {
              const stripped = inner
                .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
                .replace(/<[^>]+>/g, ' ')
                .replace(/\s+/g, ' ')
                .trim();
              if (!stripped) {
                addFinding('require-icon-button-label', tag.line, attrs.slice(0, 80));
              }
            }
          }
        }
      }
    }
  }

  // 4. Rule: no-touchmove-setdata (JSX/WXML/Vue inline & handler functions)
  const TOUCHMOVE_STATE_CALL_RE = /(?:\.\s*setData\s*\(|(?<![.\w])(?:setData|set(?!(?:Property|Attribute|Timeout|Interval|Immediate)\b)[A-Z][A-Za-z0-9]*)\s*\()/;
  const inlineTouchRe = /\b(?:onTouchMove|bindtouchmove|catchtouchmove|@touchmove(?:\.[a-z]+)*)\s*=\s*(?:\{|"([^"]*)"|'([^']*)')/g;
  while ((m = inlineTouchRe.exec(nonStyleCode)) !== null) {
    const line = indexToLine(nonStyleCode, m.index);
    if (m[1] !== undefined || m[2] !== undefined) {
      const expr = m[1] ?? m[2] ?? '';
      if (TOUCHMOVE_STATE_CALL_RE.test(expr)) {
        addFinding('no-touchmove-setdata', line, expr.slice(0, 80));
      }
    } else {
      const openIdx = m.index + m[0].length - 1;
      const closeIdx = findBalancedDelimiter(nonStyleCode, openIdx, '{', '}');
      if (closeIdx !== -1) {
        const body = nonStyleCode.slice(openIdx + 1, closeIdx);
        if (TOUCHMOVE_STATE_CALL_RE.test(body)) {
          addFinding('no-touchmove-setdata', line, body.trim().slice(0, 80));
        }
      }
    }
  }
  const fnTouchRe = /(?:function\s+([a-zA-Z0-9_$]*[Tt]ouch[Mm]ove[a-zA-Z0-9_$]*)\s*\([^)]*\)|(?:const|let|var)\s+([a-zA-Z0-9_$]*[Tt]ouch[Mm]ove[a-zA-Z0-9_$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[a-zA-Z0-9_$]+)\s*=>|\b([a-zA-Z0-9_$]*[Tt]ouch[Mm]ove[a-zA-Z0-9_$]*)\s*\([^)]*\))\s*\{/g;
  while ((m = fnTouchRe.exec(nonStyleCode)) !== null) {
    const openBrace = m.index + m[0].length - 1;
    const closeBrace = findBalancedDelimiter(nonStyleCode, openBrace, '{', '}');
    if (closeBrace === -1) continue;
    const body = nonStyleCode.slice(openBrace + 1, closeBrace);
    const callMatch = body.match(TOUCHMOVE_STATE_CALL_RE);
    if (callMatch) {
      const callLine = indexToLine(nonStyleCode, openBrace + 1 + callMatch.index);
      addFinding('no-touchmove-setdata', callLine, callMatch[0]);
    }
  }

  // Heading hierarchy skip check (e.g. h1 -> h3/h4)
  const headingRe = /<h([1-6])(?:\s|>)/gi;
  let prevLevel = 0;
  let hm;
  while ((hm = headingRe.exec(markup)) !== null) {
    const level = Number(hm[1]);
    if (prevLevel > 0 && level - prevLevel >= 2) {
      addFinding('anti-slop-patterns', indexToLine(markup, hm.index), `skipped heading level <h${prevLevel}> -> <h${level}>`);
    }
    prevLevel = level;
  }

  // Tailwind continuous animations without motion-reduce fallback
  if (firstTailwindAnimLine && !/\bmotion-reduce:|prefers-reduced-motion/.test(code)) {
    addFinding('require-reduced-motion', firstTailwindAnimLine, 'Tailwind animate-* without motion-reduce:');
  }
}

/**
 * Pure function: statically audit a single source file or snippet for UI craft & motion issues.
 */
export function lintSource(code, { filename = '', lang = 'en' } = {}) {
  if (typeof code !== 'string' || !code.trim()) {
    return { filename, findings: [], summary: { total: 0, P0: 0, P1: 0, P2: 0 } };
  }

  const useZh = String(lang || '').toLowerCase() === 'zh';
  const rawLines = code.split(/\r?\n/);
  const mode = detectMode(filename, code);
  const findings = [];
  const seen = new Set();

  const addFinding = (ruleId, line, snippet = '', severityOverride = null) => {
    if (isSuppressed(rawLines, line, ruleId)) return;
    const key = `${ruleId}:${line}:${snippet}`;
    if (seen.has(key)) return;
    seen.add(key);
    const meta = LINT_RULES[ruleId];
    findings.push({
      rule: ruleId,
      severity: severityOverride || meta.severity,
      line,
      message: useZh ? meta.zh : meta.en,
      fix: useZh ? meta.fix_zh : meta.fix_en,
      snippet: String(snippet || '').trim().replace(/\s+/g, ' ').slice(0, 96),
    });
  };

  const fileHasReducedMotion = /prefers-reduced-motion|motion-reduce:/i.test(code);
  const fileHasFocusVisible = /:focus-visible\b/i.test(code);
  const isMiniProgram = /\.(?:wxss|acss)$/i.test(filename);
  const fileHasSafeArea = /safe-area-inset-bottom/i.test(code);

  if (mode === 'css') {
    const res = lintCssBlock(code, 0, rawLines, fileHasReducedMotion, fileHasFocusVisible, addFinding, {
      isMiniProgram,
      hasSafeArea: fileHasSafeArea,
    });
    if (res.hasMotion && !fileHasReducedMotion) {
      addFinding(
        'require-reduced-motion',
        res.firstMotionLine || 1,
        res.hasKeyframesOrAnim ? '@keyframes / animation' : 'transition',
        res.hasKeyframesOrAnim ? 'P0' : 'P1',
      );
    }
  } else {
    if (mode === 'html-sfc') {
      const blocks = extractStyleBlocks(code);
      let anyMotion = false;
      let firstLine = 0;
      let anyKeyframes = false;
      for (const b of blocks) {
        const res = lintCssBlock(b.css, b.lineOffset, rawLines, fileHasReducedMotion, fileHasFocusVisible, addFinding, {
          isMiniProgram,
          hasSafeArea: fileHasSafeArea,
        });
        if (res.hasMotion) {
          anyMotion = true;
          if (!firstLine) firstLine = res.firstMotionLine;
          if (res.hasKeyframesOrAnim) anyKeyframes = true;
        }
      }
      if (anyMotion && !fileHasReducedMotion) {
        addFinding(
          'require-reduced-motion',
          firstLine || 1,
          anyKeyframes ? '<style> animations' : '<style> transitions',
          anyKeyframes ? 'P0' : 'P1',
        );
      }
    }
    lintMarkup(code, rawLines, addFinding);
  }

  const order = { P0: 0, P1: 1, P2: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity] || a.line - b.line);

  const summary = { total: findings.length, P0: 0, P1: 0, P2: 0 };
  for (const f of findings) summary[f.severity]++;

  return { filename, findings, summary };
}

/**
 * Pure function: compute a deterministic 0-100 UI Craft & Motion score + letter grade.
 */
export function scoreLintResults(results) {
  const list = Array.isArray(results) ? results : [results];
  const totals = { files: list.length, issueFiles: 0, total: 0, P0: 0, P1: 0, P2: 0 };

  for (const r of list) {
    if (!r || !r.summary) continue;
    if (r.summary.total > 0) totals.issueFiles++;
    totals.total += r.summary.total;
    totals.P0 += r.summary.P0;
    totals.P1 += r.summary.P1;
    totals.P2 += r.summary.P2;
  }

  if (totals.total === 0) {
    return { ...totals, score: 100, grade: 'A+' };
  }

  const rawPenalty = totals.P0 * 18 + totals.P1 * 9 + totals.P2 * 4;
  const effectivePenalty = totals.files <= 1 ? rawPenalty : Math.round(rawPenalty / Math.sqrt(totals.files));
  const score = Math.max(0, Math.min(98, 100 - effectivePenalty));

  let grade = 'D';
  if (score >= 95 && totals.P0 === 0) grade = 'A+';
  else if (score >= 85 && totals.P0 === 0) grade = 'A';
  else if (score >= 70) grade = 'B';
  else if (score >= 50) grade = 'C';

  return { ...totals, score, grade };
}

/**
 * Format one or more lint results into concise, readable Markdown / terminal output.
 */
export function formatLintReport(results, { lang = 'en', showFix = true } = {}) {
  const list = Array.isArray(results) ? results : [results];
  const useZh = String(lang || '').toLowerCase() === 'zh';
  const metrics = scoreLintResults(list);
  const lines = [];

  for (const r of list) {
    if (!r.findings.length) continue;
    lines.push(r.filename || (useZh ? '(代码片段)' : '(snippet)'));
    for (const f of r.findings) {
      const snip = f.snippet ? ` — ${f.snippet}` : '';
      lines.push(`  [${f.severity}] L${f.line} ${f.rule}: ${f.message}${snip}`);
      if (showFix && f.fix) {
        lines.push(`      ${useZh ? '修复' : 'Fix'}: ${f.fix}`);
      }
    }
    lines.push('');
  }

  if (metrics.total === 0) {
    return useZh
      ? `✓ MotionKit Lint 通过 · 工艺评分 ${metrics.score}/100 (${metrics.grade})：已检查 ${metrics.files} 个文件，未发现 P0/P1/P2 问题。`
      : `✓ MotionKit Lint clean · Craft Score ${metrics.score}/100 (${metrics.grade}): scanned ${metrics.files} file(s), 0 issues found.`;
  }

  const header = useZh
    ? `MotionKit Lint · 工艺评分 ${metrics.score}/100 (${metrics.grade}) · 扫描 ${metrics.files} 个文件，发现 ${metrics.total} 项问题（P0: ${metrics.P0} · P1: ${metrics.P1} · P2: ${metrics.P2}）`
    : `MotionKit Lint · Craft Score ${metrics.score}/100 (${metrics.grade}) · scanned ${metrics.files} file(s), found ${metrics.total} issue(s) (P0: ${metrics.P0} · P1: ${metrics.P1} · P2: ${metrics.P2})`;

  return [header, '', ...lines].join('\n').trim();
}

/**
 * Pure function: turn lint findings into a surgical, copy-ready prompt for AI coding agents.
 */
export function generateFixPrompt(results, { lang = 'en' } = {}) {
  const list = Array.isArray(results) ? results : [results];
  const useZh = String(lang || '').toLowerCase() === 'zh';
  const metrics = scoreLintResults(list);

  if (metrics.total === 0) {
    return useZh
      ? `所有已扫描的 ${metrics.files} 个文件均已通过 MotionKit UI 工艺与动效审计（${metrics.score}/100 · ${metrics.grade}），无需修复。`
      : `All ${metrics.files} scanned file(s) passed the MotionKit UI Craft & Motion audit (${metrics.score}/100 · ${metrics.grade}). No fixes needed.`;
  }

  const out = useZh
    ? [
        `请修复以下由 MotionKit 静态审计发现的 ${metrics.total} 项 UI 工艺与动效问题（当前工艺评分 ${metrics.score}/100 · ${metrics.grade}），严格保持现有框架与业务语义不变，仅改进样式、动效物理与边界抗压：`,
        '',
      ]
    : [
        `Fix the ${metrics.total} UI craft & motion issue(s) flagged by MotionKit Lint (current Craft Score: ${metrics.score}/100 · ${metrics.grade}). Keep the existing framework, component API, and visual intent intact — apply minimal, surgical fixes:`,
        '',
      ];

  for (const r of list) {
    if (!r.findings.length) continue;
    out.push(`### ${r.filename || (useZh ? '(代码片段)' : '(snippet)')}`);
    for (const f of r.findings) {
      const snip = f.snippet ? ` (\`${f.snippet}\`)` : '';
      out.push(`- [${f.severity}] L${f.line} \`${f.rule}\`${snip}: ${f.fix || f.message}`);
    }
    out.push('');
  }

  out.push(
    useZh
      ? '硬性约束：严禁引入额外动画运行时库；入场使用 ease-out（cubic-bezier(0.22, 1, 0.36, 1)）；所有 :hover 包裹在 @media (hover: hover)；补齐 prefers-reduced-motion 与 :focus-visible。'
      : 'Constraints: Do not add runtime animation libraries; use ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`) for entrances; guard `:hover` with `@media (hover: hover)`; include `prefers-reduced-motion` and `:focus-visible` fallbacks.',
  );

  return out.join('\n').trim();
}

const SARIF_LEVEL = { P0: 'error', P1: 'warning', P2: 'note' };

/**
 * Pure function: format lint results as SARIF 2.1.0 for CI / GitHub Code Scanning.
 */
export function formatLintSarif(results, { toolVersion = '1.1.0' } = {}) {
  const list = Array.isArray(results) ? results : [results];
  const rules = Object.entries(LINT_RULES).map(([id, meta]) => ({
    id,
    shortDescription: { text: meta.en },
    fullDescription: { text: meta.fix_en ? `${meta.en} Fix: ${meta.fix_en}` : meta.en },
    defaultConfiguration: { level: SARIF_LEVEL[meta.severity] || 'warning' },
    properties: { severity: meta.severity, tags: ['ui-craft', 'motion', 'accessibility'] },
  }));

  const sarifResults = [];
  for (const r of list) {
    if (!r || !Array.isArray(r.findings)) continue;
    const uri = (r.filename || 'snippet').replace(/\\/g, '/');
    for (const f of r.findings) {
      sarifResults.push({
        ruleId: f.rule,
        level: SARIF_LEVEL[f.severity] || 'warning',
        message: { text: f.fix ? `${f.message} Fix: ${f.fix}` : f.message },
        locations: [
          {
            physicalLocation: {
              artifactLocation: { uri },
              region: { startLine: Math.max(1, Number(f.line) || 1) },
            },
          },
        ],
      });
    }
  }

  return {
    $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
    version: '2.1.0',
    runs: [
      {
        tool: {
          driver: {
            name: 'motion-kit',
            informationUri: 'https://github.com/wangjian-damon/motion-kit',
            version: toolVersion,
            rules,
          },
        },
        results: sarifResults,
      },
    ],
  };
}
