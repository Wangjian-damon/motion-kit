/**
 * composer.js — Zero-dependency, isomorphic Intent-to-UI-Blueprint Composer.
 *
 * Turns a single natural-language requirement (EN or ZH) into a cohesive,
 * restrained UI Craft + Role-Mapped Motion Blueprint (strictly capped at 4-6
 * non-conflicting specs + explicit "Do NOT Animate" budget + stack pitfalls +
 * zero-leak Master Prompt).
 *
 * Runs identically in Node (CLI `motion-kit plan`, MCP `compose_ui_blueprint`,
 * unit tests) and the Browser (`demo/composer.html`).
 */

export const SUPPORTED_STACKS = [
  { id: 'react-tailwind', label_en: 'React + Tailwind', label_zh: 'React + Tailwind' },
  { id: 'vue', label_en: 'Vue 3', label_zh: 'Vue 3' },
  { id: 'taro-miniprogram', label_en: 'Taro / Mini Program', label_zh: 'Taro / 小程序' },
  { id: 'swiftui', label_en: 'SwiftUI (iOS)', label_zh: 'SwiftUI (iOS)' },
  { id: 'flutter', label_en: 'Flutter', label_zh: 'Flutter' },
  { id: 'vanilla', label_en: 'Vanilla Web (HTML/CSS/JS)', label_zh: '原生 Web (HTML/CSS/JS)' },
];

export const SHADCN_COMPONENT_IDS = [
  'state-button',
  'accordion',
  'anchor-popover',
  'number-flow',
  'toast-stack',
  'tooltip-group',
  'fluid-height',
  'dynamic-pill',
  'scroll-fade',
  'command-palette',
  'tabs-direction',
  'skeleton-fade',
  'ai-stream',
  'genui-message-shell',
];

const SHADCN_ID_SET = new Set(SHADCN_COMPONENT_IDS);

export const SUPPORTED_TONES = [
  { id: 'restrained', label_en: 'Restrained Product', label_zh: '克制产品风' },
  { id: 'balanced', label_en: 'Balanced Craft', label_zh: '平衡精致风' },
  { id: 'showcase', label_en: 'Expressive Showcase', label_zh: '视觉展示风' },
];

export const VISUAL_DIRECTIONS = [
  {
    id: 'minimal-precision',
    label_en: 'Minimal Precision (Linear / Vercel / Raycast)',
    label_zh: '极简精密风（Linear / Vercel / Raycast）',
    guidelines_en: [
      '92%+ neutral surface with crisp 1px low-opacity hairlines (`rgba(0,0,0,0.08)` / `rgba(255,255,255,0.10)`) and tight `-0.025em` heading tracking.',
      'Single restrained accent color reserved strictly for primary CTA, active state, and `:focus-visible`.',
    ],
    guidelines_zh: [
      '92%+ 安静中性底色配 1px 低透明描边与 `-0.025em` 紧凑标题字距，拒绝重阴影套卡。',
      '单一克制强调色仅留给主 CTA、激活态与 `:focus-visible` 焦点环。',
    ],
  },
  {
    id: 'warm-editorial',
    label_en: 'Warm Editorial (Notion / Stripe Docs / Substack)',
    label_zh: '温暖编辑风（Notion / Stripe 文档 / 内容阅读）',
    guidelines_en: [
      'Warm paper-toned neutral surface, generous `58–68ch` reading measure, comfortable `1.65` prose line-height, and subtle serif/display contrast.',
      'Calm divider hairlines and soft surface elevation steps instead of high-contrast dark chrome.',
    ],
    guidelines_zh: [
      '温润纸感中性底色、舒适 `58–68ch` 阅读列宽与 `1.65` 正文行高，突出排版呼吸感。',
      '采用柔和分隔线与轻量层级过渡，避免冷硬高对比工业框。',
    ],
  },
  {
    id: 'playful-consumer',
    label_en: 'Playful Consumer (Family / Apple Consumer)',
    label_zh: '亲和消费级（Family / Apple 消费应用）',
    guidelines_en: [
      'Generous corner radii (`16–24px`), tactile press response (`scale(0.96)`), and friendly micro-copy with clear 44×44px touch targets.',
      'Keep motion crisp (`180–260ms`) with subtle overshoot on key confirmations, never sluggish.',
    ],
    guidelines_zh: [
      '舒展大圆角（`16–24px`）、跟手指尖按压确认（`scale(0.96)`）与不小于 44×44px 的亲和触控区。',
      '关键确认保留微幅弹性回弹，常规切换保持 `180–260ms` 利落节奏。',
    ],
  },
  {
    id: 'high-density-pro',
    label_en: 'High-Density Pro (Bloomberg / Figma / TradingView)',
    label_zh: '高密度专业工作台（Bloomberg / Figma / 金融终端）',
    guidelines_en: [
      'Compact 4/8px spacing grid, crisp `tabular-nums` alignment, and color reserved strictly for semantic status/delta signals.',
      'Near-zero decorative motion: 0ms instant filters/switches and <=120ms subtle cell delta flashes.',
    ],
    guidelines_zh: [
      '紧凑 4/8px 网格密度、全局 `tabular-nums` 等宽对齐，色彩仅用于涨跌/告警等语义信号。',
      '高频操作 0ms 瞬切，仅保留 <=120ms 轻量化单元格脉冲提示。',
    ],
  },
  {
    id: 'spatial-showcase',
    label_en: 'Spatial Showcase (Apple Launch / Creative Studio)',
    label_zh: '空间展示风（Apple 发布会 / 品牌创意官网）',
    guidelines_en: [
      'Editorial oversized display typography (`-0.035em`), wide vertical rhythm (`96–140px`), and at most ONE focal Glass/3D/WebGL centerpiece.',
      'Freeze glass refraction and shut off 3D/WebGL cleanly under `prefers-reduced-motion: reduce`.',
    ],
    guidelines_zh: [
      '大字号展示排版（`-0.035em`）、阔绰纵向节奏（`96–140px`），全屏最多 1 处焦点玻璃或原生 3D/WebGL 视觉核心。',
      '在 `prefers-reduced-motion: reduce` 下明确冻结玻璃折射并关停 3D/WebGL。',
    ],
  },
];

const STACK_PROFILES = {
  'react-tailwind': {
    id: 'react-tailwind',
    name_en: 'React + Tailwind CSS',
    name_zh: 'React + Tailwind CSS',
    tempo_en: '80ms press / 160ms micro / 220ms popover / 340ms sheet',
    tempo_zh: '80ms 按压 / 160ms 微交互 / 220ms 浮层 / 340ms 抽屉',
    rules_en: [
      'Use explicit `transition-transform` / `transition-opacity` / `transition-colors` — never `transition-all`.',
      'Add `min-w-0` on every flex/grid child using `truncate` or `line-clamp-*`, and add `motion-reduce:transition-none` / `motion-reduce:animate-none`.',
      'Always pair `outline-none` with `focus-visible:ring-2 focus-visible:ring-offset-2`, and keep `:hover` styles touch-safe.',
      'Use `font-variant-numeric: tabular-nums` (`tabular-nums`) on all dynamic counters, prices, and numeric columns.',
    ],
    rules_zh: [
      '显式使用 `transition-transform` / `transition-opacity` / `transition-colors`，严禁 `transition-all`。',
      '所有带 `truncate` 或 `line-clamp-*` 的 Flex/Grid 子项必补 `min-w-0`，并补齐 `motion-reduce:transition-none` / `motion-reduce:animate-none`。',
      '使用 `outline-none` 时必须同时提供 `focus-visible:ring-2 focus-visible:ring-offset-2`，避免裸 hover 在触屏残留。',
      '所有动态计数、金额、百分比与表格数字列强制开启 `tabular-nums`。',
    ],
  },
  vue: {
    id: 'vue',
    name_en: 'Vue 3 (SFC / Scoped CSS)',
    name_zh: 'Vue 3（SFC / Scoped CSS）',
    tempo_en: '80ms press / 160ms micro / 240ms popover / 360ms drawer',
    tempo_zh: '80ms 按压 / 160ms 微交互 / 240ms 浮层 / 360ms 抽屉',
    rules_en: [
      'Write CSS custom properties from JS/composables and assemble `transform` strictly in CSS — never mutate layout geometry per frame.',
      'Wrap all `:hover` rules inside `@media (hover: hover)` and include `@media (prefers-reduced-motion: reduce)` in `<style>`.',
      'For View Transitions or measured transitions, `await nextTick()` inside the update callback so snapshots capture flushed DOM.',
      'Clean up `ResizeObserver`, `IntersectionObserver`, and `rAF` handles inside `onBeforeUnmount`.',
    ],
    rules_zh: [
      'JS/Composable 只写 CSS 自定义变量，`transform` 统一在样式层拼接，严禁逐帧触发布局重排。',
      '所有 `:hover` 规则必须包在 `@media (hover: hover)` 内，并在 `<style>` 中补齐 `@media (prefers-reduced-motion: reduce)`。',
      '涉及视图转场或动态测量时，在 DOM 变更回调中 `await nextTick()` 确保新帧已刷入。',
      '在 `onBeforeUnmount` 中彻底释放 `ResizeObserver`、`IntersectionObserver` 与 `rAF` 句柄。',
    ],
  },
  'taro-miniprogram': {
    id: 'taro-miniprogram',
    name_en: 'Taro / WeChat Mini Program (WXSS)',
    name_zh: 'Taro / 微信小程序（WXSS）',
    tempo_en: '80ms tap / 180ms feedback / 260ms popup / 340ms bottom sheet',
    tempo_zh: '80ms 按压 / 180ms 反馈 / 260ms 浮层 / 340ms 底部弹层',
    rules_en: [
      'Never call `setData` or React state updates per `touchmove` frame — drive drag offsets via CSS variables / WXS / Skyline worklets.',
      'Reserve `padding-bottom: env(safe-area-inset-bottom)` on sticky bottom bars and drawers; enforce >= 44x44px (88rpx) touch hit targets.',
      'Handle `touchcancel` identically to `touchend` so system edge-swipe gestures never leave sheets stuck mid-air.',
      'Avoid heavy `backdrop-filter` blur stacks on low-end Android WebViews; provide solid translucent surface fallbacks in `.wxss`.',
    ],
    rules_zh: [
      '严禁在 `touchmove` 每一帧里调用 `setData` 或触发 React 重渲染；拖拽跟手改用 CSS 变量 / WXS / Skyline Worklet 驱动。',
      '底部固定栏与弹层必须预留 `env(safe-area-inset-bottom)` 安全区，核心触控热区不小于 44×44px（88rpx）。',
      '`touchcancel` 必须与 `touchend` 走同一复位逻辑，防止系统边缘返回手势抢占后弹层悬空卡死。',
      '中低端 Android WebView 慎用多层 `backdrop-filter`，在 `.wxss` 中为半透明底色提供清晰降级。',
    ],
  },
  swiftui: {
    id: 'swiftui',
    name_en: 'SwiftUI (iOS Native)',
    name_zh: 'SwiftUI（iOS 原生）',
    tempo_en: '0.08s press / 0.22s snappy spring / 0.34s sheet detent',
    tempo_zh: '0.08s 按压 / 0.22s 利落弹簧 / 0.34s 弹层落档',
    rules_en: [
      'Prefer `.spring(duration: 0.28, bounce: 0.08)` over linear curves; respect `@Environment(\\.accessibilityReduceMotion)` by swapping to opacity crossfade.',
      'Use `.contentTransition(.numericText())` + `.monospacedDigit()` for rolling counters and prices.',
      'Keep hit targets >= 44x44pt via `.contentShape(Rectangle())` and use `.presentationDetents` for multi-stop sheets.',
    ],
    rules_zh: [
      '优先用 `.spring(duration: 0.28, bounce: 0.08)` 替代线性过渡，并通过 `@Environment(\\.accessibilityReduceMotion)` 在减弱动效下切为淡入淡出。',
      '动态数字与金额使用 `.contentTransition(.numericText())` 搭配 `.monospacedDigit()` 防止横向抖动。',
      '使用 `.contentShape(Rectangle())` 保证 >= 44×44pt 触控区，多档底部面板直接对接 `.presentationDetents`。',
    ],
  },
  flutter: {
    id: 'flutter',
    name_en: 'Flutter',
    name_zh: 'Flutter',
    tempo_en: '80ms press / 180ms micro / 260ms modal / 340ms sheet',
    tempo_zh: '80ms 按压 / 180ms 微交互 / 260ms 弹层 / 340ms 抽屉',
    rules_en: [
      'Prefer `Curves.easeOutCubic` for entrances and `Curves.easeInOutCubic` for on-screen moves; check `MediaQuery.disableAnimationsOf(context)`.',
      'Animate `Transform` and `Opacity` inside `RepaintBoundary` instead of rebuilding layout constraints per frame.',
      'Enable `FontFeature.tabularFigures()` on dynamic counters, prices, and table metrics.',
    ],
    rules_zh: [
      '入场优先 `Curves.easeOutCubic`、屏内位移用 `Curves.easeInOutCubic`，并响应 `MediaQuery.disableAnimationsOf(context)`。',
      '优先在 `RepaintBoundary` 内动画 `Transform` 与 `Opacity`，避免每帧重建布局约束。',
      '动态数字、金额与表格指标开启 `FontFeature.tabularFigures()` 等宽数字对齐。',
    ],
  },
  vanilla: {
    id: 'vanilla',
    name_en: 'Vanilla Web (HTML / CSS / JS)',
    name_zh: '原生 Web（HTML / CSS / JS）',
    tempo_en: '80ms press / 160ms micro / 240ms popover / 380ms sheet',
    tempo_zh: '80ms 按压 / 160ms 微交互 / 240ms 浮层 / 380ms 抽屉',
    rules_en: [
      'Keep JS writing CSS custom properties only; assemble `transform` and transitions purely in CSS with `cubic-bezier(0.22, 1, 0.36, 1)`.',
      'Wrap all `:hover` rules in `@media (hover: hover)`, provide `:focus-visible` outlines, and ship `@media (prefers-reduced-motion: reduce)`.',
      'Use CSS Grid `0fr -> 1fr` + `inert` for disclosures and native CSS Anchor Positioning with viewport flip fallback for popovers.',
    ],
    rules_zh: [
      'JS 只写 CSS 变量，`transform` 与缓动（`cubic-bezier(0.22, 1, 0.36, 1)`）全部留在 CSS 层组装。',
      '所有 `:hover` 包裹在 `@media (hover: hover)` 内，补齐 `:focus-visible` 焦点环与 `@media (prefers-reduced-motion: reduce)`。',
      '折叠面板用 CSS Grid `0fr -> 1fr` + `inert`，浮层用锚点定位配视口自动翻转降级。',
    ],
  },
};

export const COMPOSER_ARCHETYPES = [
  {
    id: 'settings-billing',
    name_en: 'SaaS Billing, Settings & Config Modal',
    name_zh: 'SaaS 计费与配置表单页',
    sample_en: 'Build a SaaS webhook & billing settings modal with live quota, retry policy accordion, and async save',
    sample_zh: '做一个带实时用量、重试策略折叠面板和异步保存的 SaaS 计费与 Webhook 设置页',
    keywords: [
      'billing', 'pricing', 'subscription', 'settings', 'config', 'webhook', 'form', 'modal',
      'dialog', 'account', 'profile', 'payment', 'checkout', 'plan', 'quota', 'auth', 'login',
      'onboarding', '计费', '账单', '订阅', '套餐', '设置', '配置', '表单', '弹窗', '支付',
      '账号', '权限', '登录', '注册', '用量', '回调', '密钥', '安全',
    ],
    layout_en: [
      'Single-column 560–680px container (or clean modal sheet) with 24px generous padding and zero nested card-inside-card clutter.',
      '3-tier ink hierarchy (Primary titles/values, ~65% secondary descriptions, ~45% metadata) over 90%+ neutral surface with 1px subtle hairlines.',
      'Persistent top-left labels (6–8px label-to-input, 16–20px field-to-field, 32px between sections) — never placeholder-only inputs.',
      'Exactly ONE high-emphasis primary CTA (bottom-right); visually separate destructive actions (ghost danger on left) instead of equal weight.',
    ],
    layout_zh: [
      '采用 560–680px 单栏配置壳层（或克制弹窗），保持 24px 呼吸内边距，避免“卡片套卡片”与重边框堆砌。',
      '严格三档字色层级（主色标题/核心数值、~65% 次色说明、~45% 弱色元信息），90%+ 中性底色配 1px 低透明描边。',
      '输入框上方保留持久化左对齐标签（标签距输入框 6–8px、字段间 16–20px、区块间 32px），绝不用 placeholder 替代标签。',
      '全屏仅保留一个高权重主操作按钮（右下），危险操作降权为左置幽灵态，严禁与主确认等权紧挨。',
    ],
    slots: [
      {
        id: 'state-button',
        role_en: 'Primary Save / Pay CTA',
        role_zh: '主保存 / 付款按钮',
        why_en: 'Locks button width via `grid-area: 1/1`, enforces 400ms anti-flash minimum spin on fast APIs, and blocks double submit.',
        why_zh: '`grid-area: 1/1` 零宽跳 + 400ms 防快接口闪屏 + 防连点重复提交。',
      },
      {
        id: 'number-flow',
        role_en: 'Monthly Spend & Quota KPI',
        role_zh: '实时费用与配额数字',
        why_en: 'Ones-anchored digit keys so only changed digits roll smoothly with `tabular-nums` and screen-reader isolation.',
        why_zh: '个位对齐逐位滚动，仅变化位平滑过渡，配合 `tabular-nums` 与读屏隔离不抖动。',
      },
      {
        id: 'accordion',
        role_en: 'Advanced Retry Policy / FAQ',
        role_zh: '高级策略 / 常见问题折叠',
        why_en: 'Bidirectional CSS Grid `0fr -> 1fr` with `min-height: 0` and `inert` focus isolation when collapsed.',
        why_zh: 'CSS Grid `0fr -> 1fr` 全引擎双向丝滑折叠 + 收起态 `inert` 隔离键盘焦点。',
      },
      {
        id: 'anchor-popover',
        role_en: 'Overflow Actions Menu',
        role_zh: '更多操作锚点浮层',
        why_en: 'Enters from `scale(0.95)` anchored to the trigger with automatic viewport edge flip (never `scale(0)` from center).',
        why_zh: '从触发器锚点 `scale(0.95)` 轻巧撑开并支持贴边自动翻转，杜绝 `scale(0)` 中心炸开。',
      },
      {
        id: 'toast-stack',
        role_en: 'Async Save / Error Feedback',
        role_zh: '保存成功 / 失败轻提示',
        why_en: '3-layer stacked peek that pauses auto-dismiss on hover and supports velocity swipe dismissal.',
        why_zh: '3 层微缩露边堆叠，悬停展开并暂停计时，支持横甩关闭。',
      },
    ],
    dont_animate_en: [
      'Form typing, inline field validation text, and sub-section tab switches (keep 0ms instant so users never wait on UI).',
      'Checkbox/radio toggles beyond an 80ms tactile press — no bouncy spring overshoots on routine settings.',
      'Never animate `width`, `height`, or `max-height` on expandable fields or buttons.',
    ],
    dont_animate_zh: [
      '输入打字、字段下方校验提示、设置子页签切换一律 0ms 即时响应，不让用户等动画演完。',
      '开关与勾选框只给 80ms 轻量确认，禁止在常规配置项上加夸张过冲回弹。',
      '严禁对按钮宽度或折叠高度直接过渡 `width` / `height` / `max-height`。',
    ],
  },
  {
    id: 'ai-chat',
    name_en: 'AI Chat, Agent Copilot & Voice Workspace',
    name_zh: 'AI 对话、智能体与语音工作台',
    sample_en: 'Design an AI copilot chat workspace with streaming replies, voice waveform input, and agent status pill',
    sample_zh: '做一个带流式输出、语音波形输入和智能体思考状态胶囊的 AI 对话助手界面',
    keywords: [
      'ai', 'chat', 'copilot', 'agent', 'llm', 'gpt', 'claude', 'gemini', 'stream', 'streaming',
      'voice', 'prompt', 'assistant', 'bot', 'conversation', 'reasoning', '对话', '聊天',
      '助手', '智能体', '大模型', '流式', '语音', '问答', '客服', '工作台', '思考', '生成',
    ],
    layout_en: [
      'Full-height message timeline constrained to 64–70ch readable prose width with calm visual contrast (avoid heavy colored chat bubbles).',
      'Top compact live status pill for agent phase (idle / thinking / tool-call / done); pinned bottom composer with comfortable 16px safe margin.',
      'Clear distinction between user prompts, assistant markdown/code blocks, and collapsible tool-call traces.',
      'Smart scroll lock that yields control the instant the user scrolls upward to read earlier turns.',
    ],
    layout_zh: [
      '全高对话时间线 + 正文限制在 64–70ch 舒适阅读宽度，弱化厚重气泡框，突出回答内容本身的排版可读性。',
      '顶部居中放置紧凑状态胶囊（空闲 / 思考中 / 调工具 / 完成），底部悬浮输入框保留清晰呼吸留白。',
      '区分用户提问、AI Markdown/代码块与可折叠的工具调用过程，信息密度高而不杂乱。',
      '流式输出具备智能锁底：只要用户向上回翻历史，立即脱锁交还滚动控制权。',
    ],
    slots: [
      {
        id: 'ai-stream',
        role_en: 'Token Stream & Smart Auto-Scroll',
        role_zh: '流式柔显与智能锁底',
        why_en: 'Softly fades incoming token chunks without layout shift and unlocks auto-scroll immediately beyond a 36px upward scroll.',
        why_zh: '新吐出片段平滑柔显不跳行，用户向上滚动超过 36px 立即脱锁，绝不抢滚轮。',
      },
      {
        id: 'voice-wave',
        role_en: 'Voice Input / Speaking Waveform',
        role_zh: '语音输入 / 播报对称频谱波',
        why_en: 'Centered sine envelope + dual harmonics driven purely by `scaleY()`, halting rAF offscreen and in background tabs.',
        why_zh: '中心正弦包络 + 双谐波仅驱动 `scaleY()` 零重排，离屏与切后台自动停帧省电。',
      },
      {
        id: 'dynamic-pill',
        role_en: 'Agent Phase & Tool Status Pill',
        role_zh: '智能体思考与工具状态胶囊',
        why_en: 'Morphs smoothly across `idle / thinking / running / done` states without shifting message layout underneath.',
        why_zh: '四态连续形变（待机/思考/执行/完成）配克制状态脉动，不挤动下方消息流。',
      },
      {
        id: 'fluid-height',
        role_en: 'Auto-Expanding Prompt Composer / Tool Drawer',
        role_zh: '自适应高度输入框 / 工具托盘',
        why_en: 'ResizeObserver measures inner wrapper into a CSS height variable with first-frame silent guard.',
        why_zh: 'ResizeObserver 测量内层写 CSS 变量，首帧静默不闪跳，展开收起丝滑自然。',
      },
      {
        id: 'tooltip-group',
        role_en: 'Composer Action Hints (Attach / Voice / Model)',
        role_zh: '输入栏工具提示组',
        why_en: '400ms cold hover delay prevents noise; 300ms warm window allows 0ms instant gliding across adjacent buttons.',
        why_zh: '首次悬停 400ms 防误触，300ms 热身窗内相邻工具按钮 0ms 瞬切提示。',
      },
    ],
    dont_animate_en: [
      'Never animate individual characters/words with bounce or slide during fast streaming — it makes reading nauseating.',
      'Switching past conversations in the sidebar must be 0ms instant.',
      'Never lock scroll against user wheel/touch drag during streaming.',
    ],
    dont_animate_zh: [
      '高速流式吐字时严禁逐字弹跳或横移，保证长时间阅读零视觉疲劳。',
      '左侧历史会话列表切换保持 0ms 瞬切，绝不加进出场过渡拖慢查找。',
      '流式过程中严禁与用户滚轮/手指对抗强拉回底部。',
    ],
  },
  {
    id: 'saas-dashboard',
    name_en: 'Real-Time Data Dashboard & Financial Metrics',
    name_zh: '实时数据看板与金融行情大盘',
    sample_en: 'Build a real-time SaaS telemetry & revenue dashboard with live KPI counters, delta flash table, and sparklines',
    sample_zh: '做一个带实时滚动指标、涨跌高亮行情表和迷你走势线的 SaaS 数据监控看板',
    keywords: [
      'dashboard', 'analytics', 'metric', 'metrics', 'chart', 'kpi', 'finance', 'financial',
      'trading', 'stock', 'crypto', 'monitor', 'telemetry', 'revenue', 'report', 'overview',
      '看板', '仪表盘', '数据', '报表', '金融', '行情', '股票', '监控', '统计', '指标',
      '大盘', '营收', '走势', '分析', '图表',
    ],
    layout_en: [
      'Quiet 92% neutral canvas with a top 3–4 KPI strip above primary trend + dense operational table (no decorative gradients competing with data).',
      'Strict numeric typography: left-align text labels, right-align all numeric columns, enforce `font-variant-numeric: tabular-nums` everywhere.',
      'Reserve semantic green/red exclusively for directional delta signals; use subtle 1px hairline grid rules instead of heavy card shadows.',
      'Explicit empty, loading skeleton, and narrow-viewport horizontal scroll-fade states.',
    ],
    layout_zh: [
      '92% 安静中性底色承载数据：顶部 3–4 张核心 KPI 指标条 + 下方主趋势与高密度明细表，避免装饰色与数据信号打架。',
      '严格数据排版：文本列左对齐、数值列统一右对齐，全局强制 `font-variant-numeric: tabular-nums` 等宽数字。',
      '红绿语义色严格只留给涨跌/告警信号，用 1px 低透明分隔线替代厚重阴影与多层套卡。',
      '补齐空态、加载态与窄屏表格横向滚动边缘羽化提示。',
    ],
    slots: [
      {
        id: 'number-flow',
        role_en: 'Headline KPI & Live Balance',
        role_zh: '核心 KPI 与实时余额数字',
        why_en: 'Rolls only changed digits with ones-anchored stability so live ticks never jitter horizontally.',
        why_zh: '个位对齐仅滚动变化位，实时刷新数值稳如磐石、绝不左右抖动。',
      },
      {
        id: 'cell-flash',
        role_en: 'Live Table Price / QPS Delta Cells',
        role_zh: '实时表格涨跌脉冲单元格',
        why_en: 'Directional green/red opacity fade with noise dead-zone filtering — draws eyes only to meaningful changes.',
        why_zh: '带死区过滤的方向性底色轻闪，只对有意义的数值变动给轻量视觉提醒。',
      },
      {
        id: 'bar-grow',
        role_en: 'Quota & Category Progress Bars',
        role_zh: '占比与配额生长进度条',
        why_en: 'Pure `scaleX()` compositor growth with stagger capped at 320ms so long lists finish briskly.',
        why_zh: '纯 `scaleX()` 合成层生长，级联延迟严格封顶 320ms 不拖沓。',
      },
      {
        id: 'sparkline-draw',
        role_en: 'Inline 7-Day Trend Sparklines',
        role_zh: '行内迷你趋势折线',
        why_en: 'Zero-chart-lib inline SVG `stroke-dashoffset` draw that stays crisp at any DPR.',
        why_zh: '零图表库依赖的纯 SVG 路径绘制，任意高清屏下锐利流畅。',
      },
      {
        id: 'scroll-fade',
        role_en: 'Overflow Filter Strip / Wide Table Edge',
        role_zh: '横向溢出表格与筛选栏羽化',
        why_en: 'Dynamic `mask-image` edge fade signals hidden columns and zeroes smoothly at scroll boundaries.',
        why_zh: '动态边缘羽化遮罩暗示可横向滑动，滚到边界时平滑归零。',
      },
    ],
    dont_animate_en: [
      'Filter toggles, date-range switches, sorting, and pagination must respond in 0ms — never replay entrance staggers on refresh.',
      'Never animate table row `height` or `width` during WebSocket updates.',
      'Avoid gratuitous 3D charts or floating glow blobs behind KPI numbers.',
    ],
    dont_animate_zh: [
      '筛选切换、排序、分页和定时刷新数据必须 0ms 响应，严禁每次刷新重播整表级联入场。',
      'WebSocket 高频推数时严禁过渡单元格 `width` / `height`。',
      '严禁在数字背后堆砌装饰性光斑、渐变或花哨 3D 柱图干扰扫读。',
    ],
  },
  {
    id: 'mobile-commerce',
    name_en: 'Mobile App, Mini Program & E-Commerce Flow',
    name_zh: '移动端 / 小程序商品详情与手势交互',
    sample_en: 'Create a mobile e-commerce product detail page with multi-snap SKU bottom sheet, swipe cart rows, and rubber-band scroll',
    sample_zh: '做一个带多档位规格选择底部弹层、左滑删购物车和橡胶越界阻尼的移动端/小程序商品详情页',
    keywords: [
      'mobile', 'mobile app', 'ios app', 'android app', 'ios', 'android', 'taro', 'miniprogram',
      'wechat', 'wxss', 'shop', 'ecommerce', 'commerce', 'product detail', 'cart', 'sku', 'sheet',
      'drawer', 'gesture', 'swipe', 'feed', '小程序', '移动端', '手机', '电商', '商品', '商品详情',
      '购物车', '规格', '抽屉', '弹层', '手势', '下单', '点单', '外卖', '社区', '信息流', '下拉',
    ],
    layout_en: [
      '390px thumb-zone layout: full-bleed top gallery, crisp price + key metadata block, and sticky bottom CTA bar with `env(safe-area-inset-bottom)`.',
      'All interactive touch targets >= 44x44px; primary CTA anchored bottom-right for natural one-handed thumb reach.',
      'Secondary options (SKU picker, coupons, address list) live inside multi-snap bottom sheets instead of nested modals.',
      'Touch-safe CSS: zero unscoped `:hover`, strict `pointercancel`/`touchcancel` recovery, and `.wxss` / WebView-friendly compositor properties.',
    ],
    layout_zh: [
      '390px 单手拇指热区布局：顶部沉浸画廊、清晰价格与核心卖点区，以及预留 `env(safe-area-inset-bottom)` 的底栏主操作条。',
      '全部可点元素热区 >= 44×44px，唯一主操作 CTA 放底栏右侧顺手位置。',
      '规格选择、优惠券、地址切换统一收进底部多档位弹层，拒绝在手机上叠居中弹窗。',
      '严格触屏卫生：零裸 `:hover`、`pointercancel`/`touchcancel` 完整复位、拖拽零每帧重排。',
    ],
    slots: [
      {
        id: 'snap-sheet',
        role_en: 'Multi-Snap SKU / Coupon Bottom Sheet',
        role_zh: '多档位规格 / 优惠券底部弹层',
        why_en: '3-tier snap stops with velocity projection (`0.55px/ms`), scroll lock, and `pointercancel` safety.',
        why_zh: '三档位落停 + 速度投影翻档 + 内部滚动锁与 `pointercancel` 安全复位。',
      },
      {
        id: 'tap',
        role_en: 'Tactile Press Feedback on Cards & CTAs',
        role_zh: '全页按钮与卡片物理按压',
        why_en: '80ms immediate `scale(0.97)` press confirmation without sluggish bounce lag.',
        why_zh: '80ms 瞬时 `scale(0.97)` 指尖实感确认，利落不拖泥带水。',
      },
      {
        id: 'swipe',
        role_en: 'Cart / List Item Swipe-to-Delete',
        role_zh: '购物车 / 列表行左滑操作',
        why_en: 'Directional axis lock separates horizontal reveal from vertical page scrolling.',
        why_zh: '方向轴锁死防斜滑误触，水平露出删除/收藏与纵向滚屏互不打架。',
      },
      {
        id: 'pull-refresh',
        role_en: 'Feed Pull-to-Refresh + Rubber Damping',
        role_zh: '下拉刷新与越界阻尼',
        why_en: 'iOS hyperbolic rubber-band (`c=0.55`) tension signals pull threshold before release.',
        why_zh: 'iOS 双曲阻尼（`c=0.55`）自然拉扯手感，过阈值清晰提示松手刷新。',
      },
      {
        id: 'sticky-title',
        role_en: 'Scroll-Linked Collapsing Header',
        role_zh: '滚动吸顶紧凑导航栏',
        why_en: 'Scroll-progress variable smoothly crossfades large title into compact nav bar without scroll jank.',
        why_zh: '滚动进度变量驱动标题收缩吸顶，告别生硬闪切。',
      },
    ],
    dont_animate_en: [
      'Never use bare `:hover` styles (iOS sticks hover state after tapping a button).',
      'Never drive drag position via React `setState` / Mini Program `setData` on every `touchmove` frame.',
      'Never block instant navigation or tab bar switching with slow page transitions.',
    ],
    dont_animate_zh: [
      '严禁裸写 `:hover`（iOS 点击后会永久粘滞高亮）。',
      '严禁在 `touchmove` 每一帧里跑 `setState` 或小程序 `setData`。',
      '底部 Tab 切换与返回操作保持极速响应，不用长动画拖慢链路。',
    ],
  },
  {
    id: 'landing-hero',
    name_en: 'Editorial Product Landing Page & Showcase',
    name_zh: '高质感产品官网与发布落地页',
    sample_en: 'Create a high-craft developer tool landing page with editorial hero, interactive pricing toggle, and FAQ',
    sample_zh: '做一个高质感开发者产品官网，带克制的主视觉 Hero、月/年付费切换定价表和 FAQ 折叠',
    keywords: [
      'landing', 'landing page', 'hero', 'homepage', 'website', 'marketing', 'portfolio', 'showcase',
      'launch', 'brand', 'editorial', 'saas site', '官网', '落地页', '主页', '首页', '营销', '宣传',
      '作品集', '发布会', '品牌', '展示页', '介绍页', '产品官网',
    ],
    layout_en: [
      'Editorial display headline (`-0.035em` tight tracking, max 16ch width) + concise 1-sentence value prop + 1 unmistakable primary CTA.',
      'Generous vertical rhythm (96–140px section padding) with an interactive product proof right below the fold instead of generic 3-column icon filler cards.',
      'Restrained palette (neutral backdrop + 1 signature accent); strictly NO cliché purple-blue gradients or decorative `blur-3xl` glow blobs.',
      'Every motion clears `will-change` after entrance and stays 100% interactive immediately on first paint.',
    ],
    layout_zh: [
      '编辑感大标题（字距 `-0.035em`、控宽 16ch 内）+ 一句话核心价值 + 首屏唯一高对比主 CTA。',
      '大方留白节奏（区块间距 96–140px），首屏下方直接放可交互的产品实证，拒绝千篇一律“三列圆图标+废话”模板块。',
      '中性画布配单一品牌强调色，坚决杜绝紫蓝渐变与无意义 `blur-3xl` 弥散光斑。',
      '入场动画绝不阻塞首屏交互，落定后自动清理 `will-change` 与 `transition-delay`。',
    ],
    slots: [
      {
        id: 'enter',
        role_en: 'Once-Only Section Reveal',
        role_zh: '视口一次入场揭示',
        why_en: 'IntersectionObserver triggers a single subtle translate + fade (capped stagger), releasing compositor layers once settled.',
        why_zh: 'IntersectionObserver 触发一次性轻微位移淡入（级联封顶），播完即释放合成层。',
      },
      {
        id: 'seg',
        role_en: 'Monthly / Yearly Pricing Switch',
        role_zh: '月付 / 年付分段滑块',
        why_en: 'Continuous sliding pill indicator gives instant spatial feedback without layout jumps.',
        why_zh: '连续滑动指示胶囊提供顺滑空间切换反馈，零布局抖动。',
      },
      {
        id: 'number-flow',
        role_en: 'Dynamic Plan Price Roll',
        role_zh: '切换套餐时的价格数字流',
        why_en: 'Rolls only changing digits when toggling billing periods with crisp `tabular-nums`.',
        why_zh: '切换月付/年付时只滚变化位，配合等宽数字显得干净高级。',
      },
      {
        id: 'spotlight',
        role_en: 'Interactive Feature Card Pointer Light',
        role_zh: '特性卡指针微光跟随',
        why_en: 'CSS variable spotlight enhances depth on desktop pointers and auto-disables on touch screens.',
        why_zh: 'CSS 变量驱动极克制的指针微光，触屏设备自动关闭不留脏态。',
      },
      {
        id: 'accordion',
        role_en: 'Pricing & Technical FAQ',
        role_zh: '定价与技术 FAQ 手风琴',
        why_en: 'Bidirectional `0fr -> 1fr` expansion with `inert` focus isolation.',
        why_zh: '双向 `0fr -> 1fr` 平滑展开与键盘焦点隔离。',
      },
    ],
    dont_animate_en: [
      'Never hijack native browser scrolling (no smooth-scroll JS libraries) or delay hero CTA clickability.',
      'Do not mount multiple simultaneous WebGL/3D canvases or infinite bouncing badges.',
      'Do not replay scroll reveal animations backwards/forwards endlessly on every tiny scroll.',
    ],
    dont_animate_zh: [
      '严禁劫持原生滚动（不引入平滑滚动劫持库），绝不让用户等入场演完才能点 CTA。',
      '单屏最多保留 1 处克制的焦点材质/Shader，严禁多块 WebGL 同时空转或徽章乱跳。',
      '视口入场只播一次，不随上下微滚反复重播打断阅读。',
    ],
  },
  {
    id: 'crud-workbench',
    name_en: 'Enterprise CRUD Workbench & Admin Console',
    name_zh: 'B 端工作台与高密度表格后台',
    sample_en: 'Build a Linear-style issue & table workbench with sticky filter toolbar, action popovers, and batch save feedback',
    sample_zh: '做一个类似 Linear 的 B 端工单与数据表格工作台，带吸顶筛选栏、行操作浮层与批量保存提示',
    keywords: [
      'admin', 'crud', 'table', 'workspace', 'linear', 'console', 'workbench', 'filter',
      'sidebar', 'issue', 'ticket', 'crm', 'erp', 'cms', 'backoffice', 'management',
      '后台', '管理', '工作台', '表格', '列表', '筛选', '工单', '审批', '运维', '控制台',
      '系统', 'b端', 'saas后台', '详情抽屉',
    ],
    layout_en: [
      'High-density split workspace: compact sidebar + sticky filter bar + full-width table with generous row scanability and right slide-over detail drawer.',
      '1px low-opacity hairlines, left-aligned text with `min-w-0 truncate`, right-aligned `tabular-nums` IDs/dates/counts.',
      'Keyboard-first polish: visible `:focus-visible` ring on every row/button, Escape to close popovers/drawers, zero competing primary CTAs.',
      'Instant responsiveness on repetitive actions; reserve motion strictly for spatial overlays and async completion feedback.',
    ],
    layout_zh: [
      '高信息密度分栏工作台：紧凑侧栏 + 吸顶筛选栏 + 清晰易扫读的数据表，详情放右侧滑出抽屉而非打断全屏跳转。',
      '1px 低透明分隔线、文本列 `min-w-0 truncate` 防撑爆、编号/时间/金额列右对齐配 `tabular-nums`。',
      '键盘优先打磨：全控件保留 `:focus-visible` 焦点环、Esc 关闭浮层、工具栏唯一主 CTA。',
      '高频重复操作 0ms 即时反馈，只把动效留给空间浮层和异步结果提示。',
    ],
    slots: [
      {
        id: 'tooltip-group',
        role_en: 'Dense Toolbar Icon Tooltips',
        role_zh: '高密度工具栏图标提示组',
        why_en: '400ms initial hover delay avoids flicker; 300ms warm window enables 0ms instant gliding across icon rows.',
        why_zh: '400ms 冷启动防闪扰，热身窗内横扫整排图标 0ms 瞬切提示。',
      },
      {
        id: 'anchor-popover',
        role_en: 'Row Overflow & Filter Popovers',
        role_zh: '行内操作与筛选锚点浮层',
        why_en: 'Opens from `scale(0.95)` aligned to trigger and flips upward cleanly near the bottom of long tables.',
        why_zh: '贴合触发点 `scale(0.95)` 弹出，长表格底部自动向上翻转不裁切。',
      },
      {
        id: 'state-button',
        role_en: 'Batch Commit / Apply CTA',
        role_zh: '批量提交 / 保存状态按钮',
        why_en: 'Prevents button width jumps and guards against double-firing bulk mutations.',
        why_zh: '零宽跳 + 400ms 防闪 + 防连点误触重复提交。',
      },
      {
        id: 'toast-stack',
        role_en: 'Batch Action & Undo Toasts',
        role_zh: '批量操作结果与撤销轻提示',
        why_en: 'Stacks multiple rapid notifications cleanly in 3 visible peek layers with hover pause.',
        why_zh: '连续操作多条反馈有序堆叠露边，悬停暂停方便点击撤销。',
      },
      {
        id: 'scroll-fade',
        role_en: 'Scrollable Filter Chips & Wide Columns',
        role_zh: '横向筛选条与宽表边缘羽化',
        why_en: 'Signals horizontal overflow cleanly without adding heavy scrollbars.',
        why_zh: '平滑边缘渐隐提示横向可滚，视觉利落无多余滚动条噪音。',
      },
    ],
    dont_animate_en: [
      'Zero animation (0ms) on sidebar route switches, search typing, filter chips, row checkboxes, and bulk select-all.',
      'Never add hover lift (`translateY`) to dense table rows — subtle background tint inside `@media (hover: hover)` is enough.',
      'Never auto-focus or trap keyboard users inside collapsed filter panels.',
    ],
    dont_animate_zh: [
      '侧栏切菜单、搜索输入、筛选勾选、行多选与全选一律 0ms 即时响应，高频工作台严禁拖泥带水。',
      '高密度表格行严禁加悬停上浮位移，仅在 `@media (hover: hover)` 内给极轻底色变化即可。',
      '收起的筛选组必须隔离焦点，不能让键盘 Tab 掉进隐藏项里。',
    ],
  },
];

// Fine-grained feature boosts so mixed 1-sentence intents adapt dynamically while staying <= 6 specs
const FEATURE_BOOSTS = [
  {
    id: 'refraction',
    keywords: ['liquid glass', 'glass', 'refraction', 'ios 26', '毛玻璃', '液态玻璃', '折射', '玻璃'],
    role_en: 'Liquid Glass Refractive Surface',
    role_zh: '斯涅尔液态玻璃折射表面',
    why_en: 'Analytical convex bevel normals + Snell’s Law (IOR 1.52) SVG displacement with frozen fallback under reduced motion.',
    why_zh: '自研解析圆角法线 + 斯涅尔折射（IOR 1.52）边缘弯曲背景光带，减弱动效下冻结保留材质。',
  },
  {
    id: 'voice-wave',
    keywords: ['voice', 'audio', 'mic', 'speech', '语音', '音频', '麦克风', '说话'],
    role_en: 'Live Voice Spectrum Waveform',
    role_zh: '语音实时对称频谱波',
    why_en: 'Centered sine envelope + dual harmonics via pure `scaleY()`, halting rAF offscreen.',
    why_zh: '中心正弦包络 + 纯 `scaleY()` 零重排，离屏自动停帧。',
  },
  {
    id: 'accordion',
    keywords: ['accordion', 'faq', 'collapse', 'expandable', '手风琴', '折叠', '展开'],
    role_en: 'Bidirectional Collapsible Section',
    role_zh: '双向平滑折叠区块',
    why_en: 'CSS Grid `0fr -> 1fr` with `min-height: 0` and `inert` focus isolation.',
    why_zh: 'CSS Grid `0fr -> 1fr` 配 `min-height: 0` 与 `inert` 焦点隔离。',
  },
  {
    id: 'number-flow',
    keywords: ['counter', 'price', 'revenue', 'balance', 'quota', 'kpi', '价格', '金额', '数字', '计数', '余额', '行情', '用量'],
    role_en: 'Live Rolling Numeric Counter',
    role_zh: '实时变动数字流',
    why_en: 'Ones-anchored digit roll with `tabular-nums` and screen-reader isolation.',
    why_zh: '个位对齐逐位滚动 + `tabular-nums` 零抖动。',
  },
  {
    id: 'context-menu',
    keywords: ['context menu', 'long press', 'right click', '长按', '右键菜单', '上下文菜单'],
    role_en: 'Press-Point Context Menu',
    role_zh: '长按 / 指尖上下文菜单',
    why_en: 'Subtle background scale (`0.96`) with 3-direction viewport edge flip.',
    why_zh: '背景微缩 0.96 + 三向视口自动翻边，不裁切。',
  },
  {
    id: 'shared-element',
    keywords: ['shared element', 'list to detail', 'hero transition', '共享元素', '列表进详情', '卡片展开'],
    role_en: 'List-to-Detail Shared Element Transition',
    role_zh: '列表到详情共享元素转场',
    why_en: 'Native View Transitions API with single-owner name handoff and reduced-motion scope.',
    why_zh: '原生 View Transitions 单持有者接力交棒，零手工测量。',
  },
  {
    id: 'shader-globe',
    keywords: ['globe', 'earth', 'world map', 'global', '地球', '全球'],
    role_en: 'Focal 3D Holographic Globe',
    role_zh: '焦点 3D 全息地球',
    why_en: 'Analytical ray-sphere WebGL shader (0KB Three.js), DPR 1.5 cap, offscreen/background halt.',
    why_zh: '零 Three.js 解析球面求交 WebGL Shader，DPR 1.5 封顶与离屏停帧。',
  },
  {
    id: 'shader-aurora',
    keywords: ['aurora', 'shader', 'webgl', '3d', '极光', '流体背景', '炫酷'],
    role_en: 'Focal Ambient WebGL Shader',
    role_zh: '焦点原生 WebGL 流体极光',
    why_en: 'Single zero-Three.js fragment shader with DPR 1.5 cap and static gradient reduced-motion fallback.',
    why_zh: '单处零 Three.js 原生 Shader，DPR 1.5 封顶，减弱动效退回静止渐变。',
  },
];

export function detectStackFromIntent(intent = '', explicitStack = '') {
  const raw = String(explicitStack || '').trim().toLowerCase();
  if (raw) {
    if (STACK_PROFILES[raw]) return raw;
    if (/taro|mini|wx|wechat|小程序/.test(raw)) return 'taro-miniprogram';
    if (/vue|nuxt/.test(raw)) return 'vue';
    if (/swift|ios/.test(raw)) return 'swiftui';
    if (/flutter|dart/.test(raw)) return 'flutter';
    if (/vanilla|html|css|web/.test(raw)) return 'vanilla';
    if (/react|next|tailwind|tsx|jsx/.test(raw)) return 'react-tailwind';
  }
  const text = String(intent || '').toLowerCase();
  if (/\b(?:taro|wxss|wxml|miniprogram|wechat)\b|小程序|微信/.test(text)) return 'taro-miniprogram';
  if (/\b(?:vue|vue3|nuxt|pinia)\b/.test(text)) return 'vue';
  if (/\b(?:swiftui|uikit)\b/.test(text)) return 'swiftui';
  if (/\b(?:flutter|dart)\b/.test(text)) return 'flutter';
  if (/\b(?:vanilla|plain html|native html)\b|原生\s*(?:html|web|js)/.test(text)) return 'vanilla';
  return 'react-tailwind';
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Pure helper: match CJK keywords by substring, and Latin/ASCII keywords/phrases
 * with non-alphanumeric word boundaries so 'ai' never matches inside 'detail' or 'email',
 * while still matching 'AI' inside mixed CJK strings like '做一个AI助手'.
 */
export function matchesKeyword(textLower, kw) {
  const cleanKw = String(kw || '').trim().toLowerCase();
  if (!cleanKw || !textLower) return false;
  if (/[\u4e00-\u9fff]/.test(cleanKw)) {
    return textLower.includes(cleanKw);
  }
  const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(cleanKw)}(?=$|[^a-z0-9])`, 'i');
  return re.test(textLower);
}

const TONE_SHOWCASE_KWS = ['3d', 'webgl', 'shader', 'liquid glass', 'showcase', '炫酷', '酷炫', '发布', '液态玻璃', '惊艳', '视觉冲击'];
const TONE_RESTRAINED_KWS = ['erp', 'crm', 'enterprise', 'minimal', 'restrained', 'admin', '极简', '克制', '金融', '财务', '后台'];

export function detectToneFromIntent(intent = '', explicitTone = '') {
  const raw = String(explicitTone || '').trim().toLowerCase();
  if (raw === 'restrained' || raw === 'balanced' || raw === 'showcase') return raw;
  const text = String(intent || '').toLowerCase();
  if (TONE_SHOWCASE_KWS.some((kw) => matchesKeyword(text, kw))) return 'showcase';
  if (TONE_RESTRAINED_KWS.some((kw) => matchesKeyword(text, kw))) return 'restrained';
  return 'balanced';
}

const STYLE_WARM_KWS = ['warm', 'editorial', 'blog', 'docs', 'article', 'newsletter', 'content', 'reading', '温暖', '杂志', '文档', '阅读', '内容', '博客'];
const STYLE_PLAYFUL_KWS = ['playful', 'consumer', 'commerce', 'shop', 'social', 'community', 'app', '亲和', '消费', '俏皮', '活力', '电商', '社交', '点单'];
const STYLE_DENSE_KWS = ['trading', 'finance', 'financial', 'terminal', 'dense', 'telemetry', 'erp', 'crm', '行情', '金融', '高密度', '终端', '专业表格', '监控'];
const STYLE_SPATIAL_KWS = ['spatial', '3d', 'webgl', 'shader', 'liquid glass', 'launch', 'showcase', '发布会', '液态玻璃', '空间', '官网'];

/**
 * Pure helper: resolve a decoupled visual aesthetic direction (`VISUAL_DIRECTIONS`).
 */
export function detectStyleFromIntent(intent = '', explicitStyle = '', archetypeId = '', tone = 'balanced') {
  const raw = String(explicitStyle || '').trim().toLowerCase();
  if (VISUAL_DIRECTIONS.some((v) => v.id === raw)) return raw;
  const text = String(intent || '').toLowerCase();
  if (tone === 'showcase' || STYLE_SPATIAL_KWS.some((kw) => matchesKeyword(text, kw))) return 'spatial-showcase';
  if (STYLE_DENSE_KWS.some((kw) => matchesKeyword(text, kw)) || archetypeId === 'saas-dashboard') return 'high-density-pro';
  if (STYLE_WARM_KWS.some((kw) => matchesKeyword(text, kw))) return 'warm-editorial';
  if (STYLE_PLAYFUL_KWS.some((kw) => matchesKeyword(text, kw)) || archetypeId === 'mobile-commerce') return 'playful-consumer';
  return 'minimal-precision';
}

/**
 * Pure helper: extract existing CSS variables, hex colors, and font stacks from a project's
 * `DESIGN.md`, `globals.css`, or `tailwind.config.*` so MotionKit inherits brand tokens instead of overriding them.
 */
export function extractDesignTokens(rawText = '') {
  const src = String(rawText || '');
  if (!src.trim()) {
    return { hasTokens: false, cssVars: [], colors: [], fonts: [], summary_en: '', summary_zh: '' };
  }

  const cssVars = [];
  const varSeen = new Set();
  const varRe = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;\n}]+)/g;
  let m;
  while ((m = varRe.exec(src)) !== null && cssVars.length < 12) {
    const entry = `${m[1]}: ${m[2].trim()}`;
    if (!varSeen.has(m[1])) {
      varSeen.add(m[1]);
      cssVars.push(entry);
    }
  }

  const colors = [];
  const colorSeen = new Set();
  const colorRe = /#(?:[0-9a-fA-F]{3,8})\b/g;
  while ((m = colorRe.exec(src)) !== null && colors.length < 10) {
    const hex = m[0].toLowerCase();
    if (!colorSeen.has(hex)) {
      colorSeen.add(hex);
      colors.push(hex);
    }
  }

  const fonts = [];
  const fontSeen = new Set();
  const fontRe = /(?:font-family|fontFamily)\s*:\s*([^;\n}]+)/gi;
  while ((m = fontRe.exec(src)) !== null && fonts.length < 4) {
    const val = m[1].trim().replace(/["']/g, '');
    if (val && !fontSeen.has(val)) {
      fontSeen.add(val);
      fonts.push(val);
    }
  }

  const hasTokens = cssVars.length > 0 || colors.length > 0 || fonts.length > 0;
  const partsEn = [];
  const partsZh = [];
  if (cssVars.length) {
    partsEn.push(`CSS vars: ${cssVars.slice(0, 6).join('; ')}`);
    partsZh.push(`CSS 变量：${cssVars.slice(0, 6).join('; ')}`);
  }
  if (colors.length) {
    partsEn.push(`Palette: ${colors.join(', ')}`);
    partsZh.push(`品牌色板：${colors.join(', ')}`);
  }
  if (fonts.length) {
    partsEn.push(`Fonts: ${fonts.join(' | ')}`);
    partsZh.push(`字体栈：${fonts.join(' | ')}`);
  }

  return {
    hasTokens,
    cssVars,
    colors,
    fonts,
    summary_en: partsEn.join(' | '),
    summary_zh: partsZh.join(' ｜ '),
  };
}

/**
 * Pure function: turn a 1-sentence requirement into a structured, cohesive UI & Motion Blueprint.
 */
export function composeUiBlueprint(
  intent = '',
  { stack = '', tone = '', style = '', designContext = '', lang = 'en', registry = null } = {},
) {
  const cleanIntent = String(intent || '').trim();
  const useZh = String(lang || '').toLowerCase() === 'zh';
  const resolvedStack = detectStackFromIntent(cleanIntent, stack);
  const resolvedTone = detectToneFromIntent(cleanIntent, tone);
  const lower = cleanIntent.toLowerCase();

  // 1. Score all archetypes
  const scored = COMPOSER_ARCHETYPES.map((arch) => {
    let pts = 0;
    const matched = [];
    for (const kw of arch.keywords) {
      if (matchesKeyword(lower, kw)) {
        // Multi-word / Chinese domain phrases get slightly stronger weight
        pts += kw.length >= 4 || /[\u4e00-\u9fff]/.test(kw) ? 3 : 2;
        matched.push(kw);
      }
    }
    return { arch, pts, matched };
  }).sort((a, b) => b.pts - a.pts);

  // Fallback when empty or ambiguous intent: pick settings-billing (or mobile-commerce if taro/swiftui/flutter)
  let primary = scored[0];
  if (!primary || primary.pts === 0) {
    const fallbackId =
      resolvedStack === 'taro-miniprogram' || resolvedStack === 'swiftui' || resolvedStack === 'flutter'
        ? 'mobile-commerce'
        : 'settings-billing';
    primary = {
      arch: COMPOSER_ARCHETYPES.find((a) => a.id === fallbackId) || COMPOSER_ARCHETYPES[0],
      pts: 0,
      matched: [],
    };
  }

  const secondary = scored.find((s) => s.arch.id !== primary.arch.id && s.pts >= 3) || null;
  const arch = primary.arch;
  const stackProfile = STACK_PROFILES[resolvedStack] || STACK_PROFILES['react-tailwind'];

  // 2. Assemble role-mapped motion budget (strict cap: 4 restrained / 5 balanced / 6 showcase)
  const maxSpecs = resolvedTone === 'restrained' ? 4 : resolvedTone === 'showcase' ? 6 : 5;
  const chosen = arch.slots.slice(0, maxSpecs).map((s) => ({ ...s }));
  const chosenIds = new Set(chosen.map((s) => s.id));

  // Apply explicit feature boosts mentioned in the user's sentence
  for (const boost of FEATURE_BOOSTS) {
    if (chosenIds.has(boost.id)) continue;
    const hit = boost.keywords.some((kw) => matchesKeyword(lower, kw));
    if (!hit) continue;
    // Do not inject heavy showcase shaders when tone is explicitly restrained
    if (resolvedTone === 'restrained' && boost.id.startsWith('shader-')) continue;
    if (chosen.length < maxSpecs) {
      chosen.push({
        id: boost.id,
        role_en: boost.role_en,
        role_zh: boost.role_zh,
        why_en: boost.why_en,
        why_zh: boost.why_zh,
      });
    } else {
      // Replace the lowest-priority tail slot to stay strictly within budget
      const removed = chosen.pop();
      chosenIds.delete(removed.id);
      chosen.push({
        id: boost.id,
        role_en: boost.role_en,
        role_zh: boost.role_zh,
        why_en: boost.why_en,
        why_zh: boost.why_zh,
      });
    }
    chosenIds.add(boost.id);
  }

  // If showcase tone on landing-hero and no focal material yet, add Snell refraction cleanly
  if (resolvedTone === 'showcase' && arch.id === 'landing-hero' && !chosenIds.has('refraction') && !chosenIds.has('shader-aurora')) {
    const glassBoost = FEATURE_BOOSTS.find((b) => b.id === 'refraction');
    if (glassBoost) {
      if (chosen.length >= maxSpecs) chosenIds.delete(chosen.pop().id);
      chosen.push({
        id: glassBoost.id,
        role_en: glassBoost.role_en,
        role_zh: glassBoost.role_zh,
        why_en: glassBoost.why_en,
        why_zh: glassBoost.why_zh,
      });
      chosenIds.add(glassBoost.id);
    }
  }

  // Hydrate metadata from registry if supplied
  const byId = new Map((registry?.effects || []).map((e) => [e.id, e]));
  const motionBudget = chosen.map((slot) => {
    const card = byId.get(slot.id);
    return {
      id: slot.id,
      name: useZh ? (card?.name || slot.role_zh) : (card?.name_en || slot.role_en),
      layer: card?.layer || 'motion',
      role: useZh ? slot.role_zh : slot.role_en,
      why: useZh ? slot.why_zh : slot.why_en,
      summary: card ? (useZh ? card.summary : (card.summary_en || card.summary)) : '',
      skillRule: card
        ? (useZh ? card.ai_assets?.skill_rule : (card.ai_assets?.skill_rule_en || card.ai_assets?.skill_rule)) || ''
        : '',
    };
  });

  const toneMeta = SUPPORTED_TONES.find((t) => t.id === resolvedTone) || SUPPORTED_TONES[1];
  const resolvedStyle = detectStyleFromIntent(cleanIntent, style, arch.id, resolvedTone);
  const styleMeta = VISUAL_DIRECTIONS.find((v) => v.id === resolvedStyle) || VISUAL_DIRECTIONS[0];
  const inheritedDesign = extractDesignTokens(designContext);

  const installableSet = new Set(motionBudget.map((m) => m.id).filter((id) => SHADCN_ID_SET.has(id)));
  if (resolvedStack === 'react-tailwind' && arch.id === 'ai-chat' && installableSet.has('ai-stream')) {
    installableSet.add('genui-message-shell');
  }
  const installableComponents = [...installableSet];
  const installCommand =
    resolvedStack === 'react-tailwind' && installableComponents.length > 0
      ? `npx github:wangjian-damon/motion-kit add ${installableComponents.join(' ')}`
      : '';

  return {
    intent: cleanIntent || (useZh ? arch.sample_zh : arch.sample_en),
    archetypeId: arch.id,
    archetypeName: useZh ? arch.name_zh : arch.name_en,
    secondaryArchetypeId: secondary?.arch.id || null,
    secondaryArchetypeName: secondary ? (useZh ? secondary.arch.name_zh : secondary.arch.name_en) : null,
    matchedKeywords: primary.matched.slice(0, 6),
    stack: resolvedStack,
    stackName: useZh ? stackProfile.name_zh : stackProfile.name_en,
    tone: resolvedTone,
    toneName: useZh ? toneMeta.label_zh : toneMeta.label_en,
    visualDirection: resolvedStyle,
    visualDirectionName: useZh ? styleMeta.label_zh : styleMeta.label_en,
    visualGuidelines: useZh ? styleMeta.guidelines_zh : styleMeta.guidelines_en,
    inheritedDesign,
    installableComponents,
    installCommand,
    tempoScale: useZh ? stackProfile.tempo_zh : stackProfile.tempo_en,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1) (enter/popover) · cubic-bezier(0.65, 0, 0.35, 1) (move)',
    layoutCraft: useZh ? arch.layout_zh : arch.layout_en,
    motionBudget,
    dontAnimate: useZh ? arch.dont_animate_zh : arch.dont_animate_en,
    stackRules: useZh ? stackProfile.rules_zh : stackProfile.rules_en,
  };
}

/**
 * Pure function: render a single copy-ready, zero-leak Master Blueprint Prompt for any AI coding agent.
 */
export function renderBlueprintPrompt(blueprint, { lang = 'en', includeSpecDetails = false } = {}) {
  const useZh = String(lang || '').toLowerCase() === 'zh';
  const bp = blueprint;
  const visualLines = Array.isArray(bp.visualGuidelines) ? bp.visualGuidelines : [];
  const inheritedLine = bp.inheritedDesign?.hasTokens
    ? (useZh
        ? `- **继承项目既有设计 Token（严禁覆盖品牌色与字体）**：${bp.inheritedDesign.summary_zh}`
        : `- **Inherit Project Design Tokens (preserve brand palette & fonts)**: ${bp.inheritedDesign.summary_en}`)
    : null;
  const quickDropInLine = bp.installCommand
    ? (useZh
        ? `- **一键拷入零依赖 React+Tailwind 组件**：\`${bp.installCommand}\``
        : `- **Quick Drop-In (Zero-Dep React+Tailwind)**: \`${bp.installCommand}\``)
    : null;

  const lines = useZh
    ? [
        `# UI 工艺与动效编排蓝图 · ${bp.archetypeName}`,
        '',
        `- **需求**：${bp.intent}`,
        `- **目标技术栈**：${bp.stackName} · **克制档位**：${bp.toneName}`,
        `- **视觉方向**：${bp.visualDirectionName || '极简精密风'}`,
        `- **统一节奏与曲线**：${bp.tempoScale} | ${bp.easing}`,
        ...(inheritedLine ? [inheritedLine] : []),
        ...(quickDropInLine ? [quickDropInLine] : []),
        '',
        '## 1. 界面布局与视觉工艺（先定秩序，再谈动效）',
        ...bp.layoutCraft.map((x) => `- ${x}`),
        ...visualLines.map((x) => `- ${x}`),
        '',
        `## 2. 自动编排的角色化动效预算（严格封顶 ${bp.motionBudget.length} 项，绝不堆砌打架）`,
        ...bp.motionBudget.map((m, i) => `${i + 1}. **${m.role}** → \`${m.id}\`（${m.name}）：${m.why}`),
        '',
        '## 3. 刻意「不做动效」的克制清单（Do NOT Animate）',
        ...bp.dontAnimate.map((x) => `- ${x}`),
        '',
        `## 4. ${bp.stackName} 专属工程底线与 Break-UI 抗压`,
        ...bp.stackRules.map((x) => `- ${x}`),
        '- 边界抗压自检：30+ 字符超长文本截断不撑破容器、补齐空态/加载/错误/禁用与 `:focus-visible`、杜绝紫蓝渐变与装饰性 `blur-3xl` 光斑。',
      ]
    : [
        `# UI Craft & Motion Blueprint · ${bp.archetypeName}`,
        '',
        `- **Goal**: ${bp.intent}`,
        `- **Target Stack**: ${bp.stackName} · **Motion Tone**: ${bp.toneName}`,
        `- **Visual Direction**: ${bp.visualDirectionName || 'Minimal Precision'}`,
        `- **Unified Tempo & Easing**: ${bp.tempoScale} | ${bp.easing}`,
        ...(inheritedLine ? [inheritedLine] : []),
        ...(quickDropInLine ? [quickDropInLine] : []),
        '',
        '## 1. Layout & Visual Craft System (Order Before Motion)',
        ...bp.layoutCraft.map((x) => `- ${x}`),
        ...visualLines.map((x) => `- ${x}`),
        '',
        `## 2. Role-Mapped Motion Budget (Capped at ${bp.motionBudget.length} Cohesive Specs — Zero Clashing)`,
        ...bp.motionBudget.map((m, i) => `${i + 1}. **${m.role}** -> \`${m.id}\` (${m.name}): ${m.why}`),
        '',
        '## 3. Explicit "Do NOT Animate" Restraint Budget',
        ...bp.dontAnimate.map((x) => `- ${x}`),
        '',
        `## 4. ${bp.stackName} Engineering Guardrails & Break-UI Protection`,
        ...bp.stackRules.map((x) => `- ${x}`),
        '- Break-UI self-check: handle 30+ char strings cleanly without breaking sibling controls; cover empty/loading/error/disabled & `:focus-visible` states; avoid cliché purple-blue gradients or decorative `blur-3xl` glow blobs.',
      ];

  if (includeSpecDetails) {
    const detailed = bp.motionBudget.filter((m) => m.skillRule);
    if (detailed.length) {
      lines.push(
        '',
        useZh ? '## 5. 选中规格的精确物理参数与硬约束' : '## 5. Exact Physics Constants & Hard Constraints (Selected Specs Only)',
      );
      for (const m of detailed) {
        lines.push('', m.skillRule.trim());
      }
    }
  }

  lines.push(
    '',
    useZh
      ? '交付要求：零额外动画运行时库依赖，按上述蓝图在当前项目技术栈内一次实现，完成后自检 `prefers-reduced-motion` 与所有边界态。'
      : 'Delivery bar: Zero external animation runtime dependencies; implement cleanly in the target stack above, honoring `prefers-reduced-motion` and all Break-UI states.',
  );

  return lines.join('\n').trim();
}
