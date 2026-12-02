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
  },
  'no-layout-transition': {
    severity: 'P1',
    en: 'Avoid transitioning layout properties (`width/height/top/left/margin/padding`); use `transform` or `grid-template-rows` instead.',
    zh: '禁止直接过渡布局属性（`width/height/top/left/margin/padding`），请改用 `transform` 或 `grid-template-rows`。',
  },
  'no-scale-zero': {
    severity: 'P1',
    en: 'Avoid starting modals/popovers from `scale(0)` / `scale-0`; start from `scale(0.95)` + `opacity: 0` anchored to the trigger.',
    zh: '弹窗与浮层避免从 `scale(0)` / `scale-0` 起步，应从 `scale(0.95)` + `opacity: 0` 并对齐触发锚点过渡。',
  },
  'no-ease-in-enter': {
    severity: 'P1',
    en: 'Avoid `ease-in` on non-exit UI animations; use `ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`) for entrances.',
    zh: '入场/交互动画不要使用 `ease-in`，应改用 `ease-out`（推荐 `cubic-bezier(0.22, 1, 0.36, 1)`）。',
  },
  'no-unscoped-hover': {
    severity: 'P1',
    en: 'Wrap `:hover` rules inside `@media (hover: hover)` so touch devices do not suffer sticky hover states.',
    zh: '裸写的 `:hover` 在触屏（尤其 iOS）上会粘滞残留，请包裹在 `@media (hover: hover)` 内。',
  },
  'require-reduced-motion': {
    severity: 'P0',
    en: 'File defines motion/animations without `prefers-reduced-motion` (or `motion-reduce:`) fallback.',
    zh: '文件定义了动效/动画，但缺少 `prefers-reduced-motion`（或 `motion-reduce:`）降级处理。',
  },
  'max-ui-duration': {
    severity: 'P2',
    en: 'Routine UI transition exceeds 450ms; keep micro-interactions 150-200ms and panels/modals 200-380ms.',
    zh: '常规 UI `transition` 时长超过 450ms；微交互建议 150–200ms，弹窗/抽屉建议 200–380ms。',
  },
  'truncate-needs-min-w-0': {
    severity: 'P1',
    en: 'Flex/grid item uses `truncate` / `text-ellipsis` without `min-w-0`, which silently breaks text truncation.',
    zh: 'Flex/Grid 子项使用了 `truncate` / `text-ellipsis` 但缺少 `min-w-0`，会导致截断静默失效。',
  },
  'anti-slop-patterns': {
    severity: 'P2',
    en: 'Detected generic AI-slop pattern (cliché purple-blue gradient, decorative blur-3xl glow blob, or skipped heading level).',
    zh: '检测到典型 AI 廉价模板套路（紫蓝渐变、装饰性 blur-3xl 光斑或跳级标题层级）。',
  },
};

export const SUPPORTED_EXTENSIONS = new Set([
  '.css',
  '.scss',
  '.less',
  '.html',
  '.htm',
  '.vue',
  '.jsx',
  '.tsx',
  '.svelte',
]);

const EXIT_HINT_RE = /\b(?:leave|exit|close|closing|out|hide|collapse|dismiss)\b|is-closing/i;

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
  if (ext === '.css' || ext === '.scss' || ext === '.less') return 'css';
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

function lintCssBlock(cssRaw, lineOffset, rawLines, fullFileHasReducedMotion, addFinding) {
  const css = stripCommentsPreserveLines(cssRaw, true);

  let hasMotion = false;
  let firstMotionLine = 0;
  let hasKeyframesOrAnim = false;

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

function lintMarkup(codeRaw, rawLines, addFinding) {
  const code = stripCommentsPreserveLines(codeRaw, false);
  // Remove <style> blocks so CSS isn't double-scanned as markup
  const markup = code.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, (m) => blankPreserveNewlines(m));

  // Scan class / className attribute values
  const classAttrRe = /\b(?:class|className)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*`([^`]*)`\s*\})/g;
  let m;
  let firstTailwindAnimLine = 0;

  while ((m = classAttrRe.exec(markup)) !== null) {
    const cls = m[1] ?? m[2] ?? m[3] ?? '';
    const line = indexToLine(markup, m.index);

    if (/\btransition-all\b/.test(cls)) {
      addFinding('no-transition-all', line, 'transition-all');
    }

    if (/\bscale-0\b/.test(cls) && !/ripple|confetti|dot|bar|progress|spark/i.test(cls)) {
      addFinding('no-scale-zero', line, 'scale-0');
    }

    if (/\bease-in\b(?!-out)/.test(cls) && !EXIT_HINT_RE.test(cls) && !EXIT_HINT_RE.test(rawLines[line - 1] || '')) {
      addFinding('no-ease-in-enter', line, 'ease-in');
    }

    const durMatch = cls.match(/\bduration-(?:(500|700|1000)|\[(\d+(?:\.\d+)?)(ms|s)\])\b/);
    if (durMatch && !/\banimate-/.test(cls)) {
      const ms = durMatch[1] ? Number(durMatch[1]) : parseDurationToMs(durMatch[2], durMatch[3]);
      if (ms > 450) {
        addFinding('max-ui-duration', line, `${durMatch[0]} (${Math.round(ms)}ms)`);
      }
    }

    if (/(?:\btruncate\b|\btext-ellipsis\b)/.test(cls) && /(?:\bflex-1\b|\bflex-auto\b|\bgrow\b|\bflex-grow\b)/.test(cls) && !/\bmin-w-0\b/.test(cls)) {
      addFinding('truncate-needs-min-w-0', line, cls.slice(0, 80));
    }

    // Anti-slop: purple-to-blue gradients
    if (
      /(?:\bfrom-(?:purple|violet|indigo)-\d+\b[^"'`]*\b(?:to-(?:blue|cyan|pink)-\d+|via-purple-\d+)\b|\bfrom-(?:blue|cyan)-\d+\b[^"'`]*\bto-(?:purple|violet|indigo)-\d+\b)/.test(cls)
    ) {
      addFinding('anti-slop-patterns', line, 'purple/indigo-to-blue gradient');
    }

    // Anti-slop: decorative blur-3xl glow blob
    if (/\bblur-3xl\b/.test(cls) && /\brounded-full\b/.test(cls) && /(?:\bpointer-events-none\b|\babsolute\b)/.test(cls)) {
      addFinding('anti-slop-patterns', line, 'decorative blur-3xl glow blob');
    }

    if (!firstTailwindAnimLine && /\banimate-(?:bounce|ping|pulse|spin|\[)/.test(cls)) {
      firstTailwindAnimLine = line;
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
      snippet: String(snippet || '').trim().replace(/\s+/g, ' ').slice(0, 96),
    });
  };

  const fileHasReducedMotion = /prefers-reduced-motion|motion-reduce:/i.test(code);

  if (mode === 'css') {
    const res = lintCssBlock(code, 0, rawLines, fileHasReducedMotion, addFinding);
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
        const res = lintCssBlock(b.css, b.lineOffset, rawLines, fileHasReducedMotion, addFinding);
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
 * Format one or more lint results into concise, readable Markdown / terminal output.
 */
export function formatLintReport(results, { lang = 'en' } = {}) {
  const list = Array.isArray(results) ? results : [results];
  const useZh = String(lang || '').toLowerCase() === 'zh';
  const totals = { files: list.length, issueFiles: 0, total: 0, P0: 0, P1: 0, P2: 0 };
  const lines = [];

  for (const r of list) {
    if (!r.findings.length) continue;
    totals.issueFiles++;
    totals.total += r.summary.total;
    totals.P0 += r.summary.P0;
    totals.P1 += r.summary.P1;
    totals.P2 += r.summary.P2;

    lines.push(r.filename || (useZh ? '(代码片段)' : '(snippet)'));
    for (const f of r.findings) {
      const snip = f.snippet ? ` — ${f.snippet}` : '';
      lines.push(`  [${f.severity}] L${f.line} ${f.rule}: ${f.message}${snip}`);
    }
    lines.push('');
  }

  if (totals.total === 0) {
    return useZh
      ? `✓ MotionKit Lint 通过：已检查 ${totals.files} 个文件，未发现 P0/P1/P2 问题。`
      : `✓ MotionKit Lint clean: scanned ${totals.files} file(s), 0 issues found.`;
  }

  const header = useZh
    ? `MotionKit Lint · 扫描 ${totals.files} 个文件，发现 ${totals.total} 项问题（P0: ${totals.P0} · P1: ${totals.P1} · P2: ${totals.P2}）`
    : `MotionKit Lint · scanned ${totals.files} file(s), found ${totals.total} issue(s) (P0: ${totals.P0} · P1: ${totals.P1} · P2: ${totals.P2})`;

  return [header, '', ...lines].join('\n').trim();
}
