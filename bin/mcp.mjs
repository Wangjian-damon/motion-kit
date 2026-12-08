#!/usr/bin/env node
/**
 * motion-kit MCP Server — 零依赖内置 Model Context Protocol（JSON-RPC 2.0 over stdio）。
 *
 * 启动方式：
 *   npx github:wangjian-damon/motion-kit mcp
 *   node bin/mcp.mjs
 *
 * 提供 6 个极省 Token 的按需编排、检索与审计工具：
 *   1. compose_ui_blueprint  — 一句话需求 → 自动编排 UI 布局工艺 + 角色化动效预算 + 禁用清单 + 精确参数蓝图
 *   2. search_motion_specs   — 按中英文关键词、场景、性质或代码层检索 69 张动效卡
 *   3. get_motion_spec       — 按 id 读取完整去库化实现规范 + 可选自定义参数覆盖（品牌色/节奏/强度）
 *   4. list_motion_presets   — 列出精选场景套件（区分 Product Core 日常业务层与 Showcase 展示层）
 *   5. get_ui_craft_baseline — 获取精简版 UI 工艺、动效克制与反 AI 廉价味默认宪法
 *   6. audit_ui_code         — 对 CSS / WXSS / HTML / Vue / React / Tailwind 代码跑 18 条静态 P0/P1/P2 审计（含动态 cn/clsx、Motion、a11y、小程序规则与 SARIF 输出）
 *
 * 兼容 Content-Length LSP 帧与换行分隔 JSON-RPC 2.0（适配 Claude Code / Cursor / Antigravity / Windsurf）。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintSource, formatLintReport, formatLintSarif, generateFixPrompt, getUiCraftBaseline } from '../src/lint.js';
import { composeUiBlueprint, renderBlueprintPrompt } from '../src/composer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'dist', 'registry.json');
const SHADCN_DIR = path.join(ROOT, 'dist', 'shadcn');

export const MCP_PRESETS = [
  { id: 'product-micro', tier: 'product', name: 'Product Micro-Interactions', ids: ['state-button', 'toast-stack', 'accordion', 'anchor-popover', 'number-flow', 'tooltip-group', 'fluid-height', 'dynamic-pill', 'scroll-fade', 'command-palette', 'drag-reorder', 'tabs-direction', 'skeleton-fade'] },
  { id: 'ai-interfaces', tier: 'product', name: 'AI Chat & Voice Pack', ids: ['ai-stream', 'voice-wave', 'dynamic-pill', 'shader-orb', 'fluid-height', 'command-palette', 'skeleton-fade'] },
  { id: 'mobile-gestures', tier: 'product', name: 'iOS Touch Gestures', ids: ['tap', 'long-press', 'context-menu', 'bottom-sheet', 'snap-sheet', 'swipe', 'pull-refresh', 'edge-back', 'rubber-band', 'drag-reorder'] },
  { id: 'saas-data', tier: 'product', name: 'SaaS Data Dashboard', ids: ['number-flow', 'bar-grow', 'bar-3d', 'cell-flash', 'sparkline-draw', 'count-up', 'state-button', 'toast-stack', 'tabs-direction', 'skeleton-fade'] },
  { id: 'liquid-glass', tier: 'showcase', name: 'Apple Liquid Glass', ids: ['glass-base', 'refraction', 'glass-tap'] },
  { id: 'spatial-3d', tier: 'showcase', name: '3D & Spatial Showcase', ids: ['shader-metaballs', 'shader-dna', 'shader-globe', 'shader-terrain', 'shader-torus', 'shader-particles', 'holo-card', 'card-deck', 'flip-clock', 'book-3d', 'coverflow', 'bar-3d'] },
  { id: 'webgl-3d', tier: 'showcase', name: 'Native WebGL 3D Shaders (0 Three.js)', ids: ['shader-aurora', 'shader-orb', 'shader-ripple', 'shader-torus', 'shader-particles', 'shader-globe', 'shader-terrain', 'shader-metaballs', 'shader-dna'] },
];

const NATURE_ALIAS = {
  feedback: '反馈',
  continuity: '连续',
  direction: '方向',
  weight: '权重',
  material: '材质',
  rhythm: '节奏',
};

const NATURE_EN = {
  '反馈': 'Feedback',
  '连续': 'Continuity',
  '方向': 'Direction',
  '权重': 'Weight',
  '材质': 'Material',
  '节奏': 'Rhythm',
};

export const MCP_TOOLS = [
  {
    name: 'compose_ui_blueprint',
    description: 'PRIMARY ENTRY POINT: Turn a 1-sentence UI requirement (English or Chinese) into a complete, cohesive UI Craft + Role-Mapped Motion Blueprint (layout hierarchy, visual direction, optional project token inheritance, capped 4-6 non-conflicting specs with exact constants, explicit "Do NOT Animate" budget, and stack-specific Break-UI guardrails). Call this first instead of browsing 73 cards one by one.',
    inputSchema: {
      type: 'object',
      required: ['intent'],
      properties: {
        intent: { type: 'string', description: 'One-sentence description of the UI to build (e.g., "SaaS billing & webhook settings modal", "AI chat with voice input", "Taro mini-program product detail sheet")' },
        stack: { type: 'string', description: 'Optional target stack: react-tailwind | vue | taro-miniprogram | swiftui | flutter | vanilla (auto-detected from intent if omitted)' },
        tone: { type: 'string', enum: ['restrained', 'balanced', 'showcase'], description: 'Optional motion intensity tier (default auto-detected)' },
        style: { type: 'string', enum: ['minimal-precision', 'warm-editorial', 'playful-consumer', 'high-density-pro', 'spatial-showcase'], description: 'Optional visual aesthetic direction decoupled from motion physics' },
        designContext: { type: 'string', description: 'Optional snippet of project DESIGN.md, globals.css, or tailwind.config so MotionKit inherits brand colors, CSS variables, and fonts' },
        lang: { type: 'string', enum: ['en', 'zh'], description: 'Output language (default "en")' },
        includeSpecDetails: { type: 'boolean', description: 'Include full physics constants & constraints for the selected 4-6 specs (default true)' },
      },
    },
  },
  {
    name: 'search_motion_specs',
    description: 'Search MotionKit framework-agnostic UI motion & native WebGL 3D specs (73 live effects) by English/Chinese keyword, nature, layer, or scenario preset.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Keyword in English or Chinese (e.g., "bottom sheet", "globe", "glass", "streaming", "tooltip")' },
        nature: { type: 'string', description: 'Nature filter: feedback|continuity|direction|weight|material|rhythm or Chinese equivalent' },
        layer: { type: 'string', description: 'Layer filter: motion|mobile|glass|3d|fun|webgl' },
        scenario: { type: 'string', description: 'Optional preset scenario id: ai-interfaces|product-micro|webgl-3d|spatial-3d|liquid-glass|mobile-gestures|saas-data' },
        limit: { type: 'number', description: 'Max results to return (default 12, max 30)' },
      },
    },
  },
  {
    name: 'get_motion_spec',
    description: 'Retrieve the full framework-agnostic implementation spec, physics constants, degradation contract, pitfalls, and zero-leak prompt for a single MotionKit effect ID, with optional custom parameter overrides.',
    inputSchema: {
      type: 'object',
      required: ['id'],
      properties: {
        id: { type: 'string', description: 'Effect ID (e.g., "shader-globe", "refraction", "ai-stream", "bottom-sheet")' },
        lang: { type: 'string', enum: ['en', 'zh'], description: 'Output language for the implementation spec (default "en")' },
        accentColor: { type: 'string', description: 'Optional brand hex color override (e.g., "#38bdf8")' },
        tempoScale: { type: 'number', description: 'Optional animation speed multiplier (e.g., 0.75 for slower, 1.25 for snappier)' },
        intensity: { type: 'number', description: 'Optional visual intensity/depth multiplier (e.g., 0.8 subtle, 1.3 expressive)' },
      },
    },
  },
  {
    name: 'list_motion_presets',
    description: 'List curated MotionKit scenario bundles grouped into Product Core (everyday UI) and Showcase (opt-in spatial/glass/3D).',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'get_ui_craft_baseline',
    description: 'Return the concise, framework-agnostic MotionKit UI Craft & Motion Engineering baseline (restraint rules, easing/duration scale, edge-case resilience, and anti-AI-slop floor).',
    inputSchema: {
      type: 'object',
      properties: {
        lang: { type: 'string', enum: ['en', 'zh'], description: 'Output language (default "en")' },
      },
    },
  },
  {
    name: 'audit_ui_code',
    description: 'Statically audit CSS, WXSS, HTML, Vue, JSX/TSX, or Tailwind (including cn/clsx/cva, Motion props, a11y & MiniProgram) across 18 UI craft & motion rules (Craft Score 0-100, exact fixes, SARIF 2.1.0, or AI Fix Prompt).',
    inputSchema: {
      type: 'object',
      required: ['code'],
      properties: {
        code: { type: 'string', description: 'Source code or stylesheet text to audit' },
        filename: { type: 'string', description: 'Optional filename hint (e.g., "Modal.tsx", "Card.vue", "styles.css", "card.wxss")' },
        lang: { type: 'string', enum: ['en', 'zh'], description: 'Report language (default "en")' },
        asFixPrompt: { type: 'boolean', description: 'When true, return a copy-ready surgical fix prompt instead of the standard report' },
        format: { type: 'string', enum: ['report', 'prompt', 'sarif'], description: 'Optional output format (defaults to "report", or "prompt" when asFixPrompt is true)' },
      },
    },
  },
];

export const SEARCH_SYNONYMS = {
  modal: ['pop', 'anchor-popover', 'bottom-sheet', 'dialog', 'overlay'],
  dialog: ['pop', 'anchor-popover', 'bottom-sheet', 'modal'],
  popup: ['pop', 'anchor-popover', 'context-menu', 'popover'],
  popover: ['anchor-popover', 'pop', 'tooltip-group'],
  drawer: ['bottom-sheet', 'snap-sheet', 'sheet'],
  sheet: ['bottom-sheet', 'snap-sheet', 'drawer'],
  spinner: ['state-button', 'loading'],
  loading: ['state-button', 'skeleton'],
  submit: ['state-button', 'button'],
  counter: ['number-flow', 'count-up', 'odometer'],
  price: ['number-flow', 'count-up', 'cell-flash'],
  odometer: ['number-flow', 'count-up'],
  digits: ['number-flow', 'count-up', 'flip-clock'],
  collapse: ['accordion', 'fluid-height'],
  expand: ['accordion', 'fluid-height', 'dynamic-pill'],
  faq: ['accordion'],
  disclosure: ['accordion'],
  notification: ['toast-stack'],
  snackbar: ['toast-stack'],
  toast: ['toast-stack'],
  alert: ['toast-stack'],
  tabs: ['seg', 'tabs-direction', 'segmented'],
  switcher: ['seg', 'tabs-direction'],
  segmented: ['seg'],
  cmdk: ['command-palette'],
  cmd: ['command-palette'],
  command: ['command-palette'],
  palette: ['command-palette'],
  reorder: ['drag-reorder'],
  sortable: ['drag-reorder'],
  kanban: ['drag-reorder'],
  skeleton: ['skeleton-fade'],
  shimmer: ['skeleton-fade'],
  hint: ['tooltip-group'],
  hover: ['tooltip-group', 'spotlight', 'tilt', 'magnetic'],
  tooltip: ['tooltip-group', 'anchor-popover'],
  drag: ['swipe', 'snap-sheet', 'bottom-sheet', 'rubber-band', 'detent', 'card-deck'],
  gesture: ['swipe', 'snap-sheet', 'bottom-sheet', 'rubber-band', 'pull-refresh', 'edge-back', 'long-press'],
  overscroll: ['rubber-band', 'pull-refresh'],
  hero: ['shared-element', 'enter', 'split'],
  transition: ['shared-element', 'pop', 'fluid-height'],
  flip: ['shared-element', 'flip-clock'],
  stream: ['ai-stream', 'voice-wave'],
  streaming: ['ai-stream'],
  llm: ['ai-stream', 'dynamic-pill', 'voice-wave'],
  chat: ['ai-stream', 'voice-wave', 'dynamic-pill', 'fluid-height'],
  typing: ['ai-stream', 'scramble'],
  glass: ['glass-base', 'refraction', 'glass-tap'],
  frosted: ['glass-base', 'refraction'],
  liquid: ['refraction', 'glass-base', 'glass-tap', 'shader-metaballs'],
  chart: ['bar-grow', 'sparkline-draw', 'bar-3d'],
  sparkline: ['sparkline-draw'],
  metric: ['number-flow', 'cell-flash', 'bar-grow', 'count-up'],
  table: ['cell-flash', 'scroll-fade', 'number-flow'],
  '弹窗': ['pop', 'anchor-popover', 'bottom-sheet'],
  '抽屉': ['bottom-sheet', 'snap-sheet'],
  '折叠': ['accordion', 'fluid-height'],
  '折叠面板': ['accordion', 'fluid-height'],
  '数字': ['number-flow', 'count-up', 'flip-clock'],
  '加载': ['state-button'],
  '提示': ['toast-stack', 'tooltip-group', 'anchor-popover'],
  '玻璃': ['glass-base', 'refraction', 'glass-tap'],
  '手势': ['swipe', 'snap-sheet', 'bottom-sheet', 'rubber-band', 'pull-refresh', 'edge-back', 'long-press'],
  '流式': ['ai-stream'],
};

const SHOWCASE_QUERY_HINT_RE = /\b(?:3d|webgl|shader|glass|fun|globe|dna|aurora|metaballs|terrain|torus|particles|holo|confetti|glitch)\b|极光|玻璃|粒子|全息/i;

function tokenizeSearchQuery(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const rawParts = q.split(/[\s,;|/\\+·•:：()[\]{}"']+/).filter(Boolean);
  const tokens = [];
  for (const part of rawParts) {
    // Split mixed CJK / ASCII boundaries cleanly while keeping intact CJK sequences
    const sub = part.match(/[\u4e00-\u9fff]+|[a-z0-9_-]+/g);
    if (sub) tokens.push(...sub);
  }
  return [...new Set(tokens)];
}

/**
 * Pure function: search and rank MotionKit specs with multi-token + synonym scoring.
 */
export function searchMotionSpecs(registry, { query = '', nature = '', layer = '', scenario = '', limit = 12 } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const natRaw = String(nature || '').trim().toLowerCase();
  const nat = NATURE_ALIAS[natRaw] || String(nature || '').trim();
  const layerClean = String(layer || '').trim().toLowerCase();
  const scenarioClean = String(scenario || '').trim().toLowerCase();
  const maxLimit = Math.max(1, Math.min(30, Number(limit) || 12));

  const preset = scenarioClean ? MCP_PRESETS.find((p) => p.id === scenarioClean) : null;
  const presetSet = preset ? new Set(preset.ids) : null;

  const filtered = (registry?.effects || []).filter((e) => {
    if (presetSet && !presetSet.has(e.id)) return false;
    if (nat && e.nature !== nat) return false;
    if (layerClean && e.layer !== layerClean) return false;
    return true;
  });

  if (!q) {
    return {
      total: filtered.length,
      items: filtered.slice(0, maxLimit).map((e) => ({
        id: e.id,
        name_en: e.name_en || e.name,
        name: e.name,
        nature: e.nature,
        layer: e.layer,
        platform: e.platform,
        summary_en: e.summary_en || e.summary,
      })),
    };
  }

  const tokens = tokenizeSearchQuery(q);
  const preferProduct = !SHOWCASE_QUERY_HINT_RE.test(q);
  const scored = [];

  for (const e of filtered) {
    const idLower = (e.id || '').toLowerCase();
    const nameHay = `${e.name || ''} ${e.name_en || ''}`.toLowerCase();
    const summaryHay = `${e.summary || ''} ${e.summary_en || ''} ${e.source || ''} ${e.source_en || ''}`.toLowerCase();
    const promptHay = `${e.ai_assets?.prompt_en || ''} ${e.ai_assets?.prompt || ''}`.toLowerCase();

    let score = 0;
    let matchedTokens = 0;

    if (idLower === q) score += 14;
    else if (idLower.includes(q)) score += 7;

    for (const tok of tokens) {
      let tokScore = 0;
      const allowSubstr = tok.length >= 2 || /[\u4e00-\u9fff]/.test(tok);
      if (idLower === tok) tokScore += 10;
      else if (allowSubstr && idLower.includes(tok)) tokScore += 6;
      if (allowSubstr && nameHay.includes(tok)) tokScore += 6;
      if (allowSubstr && summaryHay.includes(tok)) tokScore += 3;
      if (allowSubstr && promptHay.includes(tok)) tokScore += 1.5;

      const syns = SEARCH_SYNONYMS[tok];
      if (syns) {
        if (syns.includes(idLower)) {
          tokScore += 4.5;
        } else if (syns.some((s) => idLower.includes(s) || nameHay.includes(s) || summaryHay.includes(s))) {
          tokScore += 2.5;
        }
      }

      if (tokScore > 0) {
        matchedTokens++;
        score += tokScore;
      }
    }

    if (score === 0) continue;
    if (tokens.length > 1 && matchedTokens === tokens.length) score += 5;
    if (preferProduct && (e.layer === 'motion' || e.layer === 'mobile')) score += 0.5;

    scored.push({ e, score });
  }

  scored.sort((a, b) => b.score - a.score);

  return {
    total: scored.length,
    items: scored.slice(0, maxLimit).map(({ e }) => ({
      id: e.id,
      name_en: e.name_en || e.name,
      name: e.name,
      nature: e.nature,
      layer: e.layer,
      platform: e.platform,
      summary_en: e.summary_en || e.summary,
    })),
  };
}

export function formatParametricOverride({ accentColor, tempoScale, intensity } = {}) {
  const parts = [];
  if (typeof accentColor === 'string' && accentColor.trim()) parts.push(`accentColor=${accentColor.trim()}`);
  if (typeof tempoScale === 'number' && Number.isFinite(tempoScale) && tempoScale !== 1) parts.push(`tempoScale=${tempoScale}x`);
  if (typeof intensity === 'number' && Number.isFinite(intensity) && intensity !== 1) parts.push(`intensity=${intensity}x`);
  if (!parts.length) return '';
  return [
    'Custom Parameter Overrides (apply these exact target values when implementing):',
    `- ${parts.join(' | ')}`,
    '',
  ].join('\n');
}

export const MCP_RESOURCES = [
  { uri: 'motion://baseline/en', name: 'UI Craft & Motion Baseline (EN)', mimeType: 'text/markdown', description: 'Always-on UI craft, motion restraint, and anti-AI-slop baseline in English.' },
  { uri: 'motion://baseline/zh', name: 'UI 工艺与动效默认宪法 (ZH)', mimeType: 'text/markdown', description: 'Always-on UI craft, motion restraint, and anti-AI-slop baseline in Chinese.' },
  { uri: 'motion://registry', name: 'MotionKit Effect Specs Registry', mimeType: 'application/json', description: 'Compact JSON index of all framework-agnostic MotionKit effect specs.' },
  { uri: 'motion://shadcn-registry', name: 'MotionKit Zero-Dep shadcn Registry', mimeType: 'application/json', description: 'shadcn-compatible registry index of 12 zero-dependency React + Tailwind + TS primitives.' },
];

export const MCP_RESOURCE_TEMPLATES = [
  { uriTemplate: 'motion://specs/{id}', name: 'MotionKit Effect Spec', mimeType: 'text/markdown', description: 'Framework-agnostic implementation spec for a single MotionKit effect ID.' },
  { uriTemplate: 'motion://shadcn/{id}', name: 'shadcn Registry Component JSON', mimeType: 'application/json', description: 'shadcn registry-item JSON with clean React + Tailwind + TypeScript source for a single component ID.' },
];

export const MCP_PROMPTS = [
  {
    name: 'motion-plan',
    description: 'Generate a cohesive UI Craft + Role-Mapped Motion Blueprint from a 1-sentence intent.',
    arguments: [
      { name: 'intent', description: 'One-sentence description of the screen or component', required: true },
      { name: 'stack', description: 'Target stack (react-tailwind | vue | taro-miniprogram | swiftui | flutter | vanilla)', required: false },
      { name: 'tone', description: 'Motion intensity (restrained | balanced | showcase)', required: false },
      { name: 'style', description: 'Visual direction (minimal-precision | warm-editorial | playful-consumer | high-density-pro | spatial-showcase)', required: false },
      { name: 'lang', description: 'en | zh', required: false },
    ],
  },
  {
    name: 'motion-audit',
    description: 'Audit source code across 18 UI craft & motion rules and produce a surgical AI Fix Prompt.',
    arguments: [
      { name: 'code', description: 'Component or stylesheet code to audit', required: true },
      { name: 'filename', description: 'Optional filename hint (e.g. Modal.tsx)', required: false },
      { name: 'lang', description: 'en | zh', required: false },
    ],
  },
  {
    name: 'motion-spec',
    description: 'Load the full framework-agnostic implementation spec for a single MotionKit effect ID.',
    arguments: [
      { name: 'id', description: 'MotionKit effect ID (e.g. state-button, command-palette)', required: true },
      { name: 'lang', description: 'en | zh', required: false },
    ],
  },
];

function renderSpecText(card, args = {}) {
  const override = formatParametricOverride(args);
  const useZh = String(args.lang || '').toLowerCase() === 'zh';
  const promptBody = useZh
    ? (card.ai_assets?.prompt || '')
    : (card.ai_assets?.prompt_en || card.ai_assets?.prompt || '');
  const dontDoBody = useZh
    ? (card.ai_assets?.dont_do || '')
    : (card.ai_assets?.dont_do_en || card.ai_assets?.dont_do || '');
  const natureOut = useZh ? card.nature : (NATURE_EN[card.nature] || card.nature);
  return [
    `# ${useZh ? card.name : (card.name_en || card.name)} (${card.id})`,
    `Layer: ${card.layer} | Nature: ${natureOut} | Platform: ${card.platform}`,
    `Origin: ${useZh ? card.source : (card.source_en || card.source)}`,
    '',
    override,
    '## Implementation Spec (Framework-Agnostic)',
    promptBody,
    dontDoBody ? `\n## Do NOT Do\n${dontDoBody}` : '',
  ].filter(Boolean).join('\n');
}

/**
 * 纯函数：处理单条 MCP JSON-RPC 2.0 消息（可单测，无 I/O 副作用）。
 * Notification 消息返回 null（不回包）。
 */
export function handleMcpMessage(msg, registry) {
  if (!msg || typeof msg !== 'object') return null;
  const { id, method, params } = msg;

  // Notifications have no id
  if (method === 'notifications/initialized' || (id === undefined && method?.startsWith('notifications/'))) {
    return null;
  }

  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const err = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } });

  if (method === 'initialize') {
    return ok({
      protocolVersion: params?.protocolVersion || '2024-11-05',
      capabilities: { tools: {}, resources: {}, prompts: {} },
      serverInfo: { name: 'motion-kit', version: '1.0.0' },
    });
  }

  if (method === 'ping') {
    return ok({});
  }

  if (method === 'tools/list') {
    return ok({ tools: MCP_TOOLS });
  }

  if (method === 'resources/list') {
    return ok({ resources: MCP_RESOURCES });
  }

  if (method === 'resources/templates/list') {
    return ok({ resourceTemplates: MCP_RESOURCE_TEMPLATES });
  }

  if (method === 'resources/read') {
    const uri = String(params?.uri || '').trim();
    if (uri === 'motion://baseline/en') {
      return ok({ contents: [{ uri, mimeType: 'text/markdown', text: getUiCraftBaseline('en') }] });
    }
    if (uri === 'motion://baseline/zh') {
      return ok({ contents: [{ uri, mimeType: 'text/markdown', text: getUiCraftBaseline('zh') }] });
    }
    if (uri === 'motion://registry') {
      const compact = {
        count: registry?.count || 0,
        effects: (registry?.effects || []).map((e) => ({
          id: e.id,
          name: e.name_en || e.name,
          layer: e.layer,
          nature: NATURE_EN[e.nature] || e.nature,
          platform: e.platform,
          summary: e.summary_en || e.summary,
        })),
      };
      return ok({ contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(compact, null, 2) }] });
    }
    if (uri === 'motion://shadcn-registry') {
      const regPath = path.join(SHADCN_DIR, 'registry.json');
      if (!fs.existsSync(regPath)) return err(-32602, 'shadcn registry not built yet');
      return ok({ contents: [{ uri, mimeType: 'application/json', text: fs.readFileSync(regPath, 'utf8') }] });
    }
    if (uri.startsWith('motion://specs/')) {
      const specId = uri.slice('motion://specs/'.length).trim();
      const card = (registry?.effects || []).find((e) => e.id === specId);
      if (!card) return err(-32602, `Unknown spec resource: ${uri}`);
      return ok({ contents: [{ uri, mimeType: 'text/markdown', text: renderSpecText(card, { lang: 'en' }) }] });
    }
    if (uri.startsWith('motion://shadcn/')) {
      const itemId = uri.slice('motion://shadcn/'.length).trim();
      if (!/^[a-z0-9-]+$/.test(itemId)) return err(-32602, `Invalid shadcn resource URI: ${uri}`);
      const itemPath = path.join(SHADCN_DIR, 'r', `${itemId}.json`);
      if (!fs.existsSync(itemPath)) return err(-32602, `Unknown shadcn resource: ${uri}`);
      return ok({ contents: [{ uri, mimeType: 'application/json', text: fs.readFileSync(itemPath, 'utf8') }] });
    }
    return err(-32602, `Resource not found: ${uri}`);
  }

  if (method === 'prompts/list') {
    return ok({ prompts: MCP_PROMPTS });
  }

  if (method === 'prompts/get') {
    const promptName = String(params?.name || '').trim();
    const args = params?.arguments || {};
    if (promptName === 'motion-plan') {
      const intent = String(args.intent || '').trim();
      if (!intent) return err(-32602, 'Missing required argument "intent"');
      const lang = args.lang || 'en';
      const bp = composeUiBlueprint(intent, {
        stack: args.stack || '',
        tone: args.tone || '',
        style: args.style || '',
        designContext: args.designContext || '',
        lang,
        registry,
      });
      return ok({
        description: `UI Craft & Motion Blueprint for: ${intent}`,
        messages: [{ role: 'user', content: { type: 'text', text: renderBlueprintPrompt(bp, { lang, includeSpecDetails: true }) } }],
      });
    }
    if (promptName === 'motion-audit') {
      const code = String(args.code || '');
      if (!code.trim()) return err(-32602, 'Missing required argument "code"');
      const lang = args.lang || 'en';
      const result = lintSource(code, { filename: String(args.filename || ''), lang });
      return ok({
        description: 'MotionKit 18-rule UI Craft & Motion Fix Prompt',
        messages: [{ role: 'user', content: { type: 'text', text: generateFixPrompt(result, { lang }) } }],
      });
    }
    if (promptName === 'motion-spec') {
      const targetId = String(args.id || '').trim();
      const card = (registry?.effects || []).find((e) => e.id === targetId);
      if (!card) return err(-32602, `Effect "${targetId}" not found`);
      return ok({
        description: `Framework-agnostic implementation spec for ${targetId}`,
        messages: [{ role: 'user', content: { type: 'text', text: renderSpecText(card, { lang: args.lang || 'en' }) } }],
      });
    }
    return err(-32602, `Unknown prompt: ${promptName}`);
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === 'compose_ui_blueprint') {
      const intent = String(args.intent || '').trim();
      if (!intent) {
        return ok({
          isError: true,
          content: [{ type: 'text', text: 'Missing required parameter "intent".' }],
        });
      }
      const lang = args.lang || 'en';
      const bp = composeUiBlueprint(intent, {
        stack: args.stack || '',
        tone: args.tone || '',
        style: args.style || '',
        designContext: args.designContext || '',
        lang,
        registry,
      });
      const includeSpecDetails = args.includeSpecDetails !== false;
      const text = renderBlueprintPrompt(bp, { lang, includeSpecDetails });
      return ok({ content: [{ type: 'text', text }] });
    }

    if (toolName === 'list_motion_presets') {
      const text = MCP_PRESETS.map((p) => `- [${p.tier === 'product' ? 'Product Core' : 'Showcase'}] **${p.id}** (${p.name}): ${p.ids.join(', ')}`).join('\n');
      return ok({ content: [{ type: 'text', text }] });
    }

    if (toolName === 'get_ui_craft_baseline') {
      const text = getUiCraftBaseline(args.lang || 'en');
      return ok({ content: [{ type: 'text', text }] });
    }

    if (toolName === 'audit_ui_code') {
      const code = String(args.code || '');
      if (!code.trim()) {
        return ok({
          isError: true,
          content: [{ type: 'text', text: 'Missing required parameter "code".' }],
        });
      }
      const lang = args.lang || 'en';
      const result = lintSource(code, { filename: String(args.filename || ''), lang });
      const fmt = args.format || (args.asFixPrompt ? 'prompt' : 'report');
      const report = fmt === 'sarif'
        ? JSON.stringify(formatLintSarif(result), null, 2)
        : (fmt === 'prompt' ? generateFixPrompt(result, { lang }) : formatLintReport(result, { lang }));
      return ok({ content: [{ type: 'text', text: report }] });
    }

    if (toolName === 'search_motion_specs') {
      const { total, items } = searchMotionSpecs(registry, args);
      const summary = items.length
        ? items.map((x) => `- \`${x.id}\` **${x.name_en}** (${x.layer}/${x.platform}): ${x.summary_en}`).join('\n')
        : 'No matching MotionKit specs found. Call list_motion_presets or broaden query.';
      return ok({
        content: [{ type: 'text', text: `Found ${total} specs (showing ${items.length}):\n\n${summary}` }],
      });
    }

    if (toolName === 'get_motion_spec') {
      const targetId = String(args.id || '').trim();
      const card = (registry?.effects || []).find((e) => e.id === targetId);
      if (!card) {
        return ok({
          isError: true,
          content: [{ type: 'text', text: `Effect "${targetId}" not found. Use search_motion_specs to find valid IDs.` }],
        });
      }
      return ok({ content: [{ type: 'text', text: renderSpecText(card, args) }] });
    }

    return err(-32601, `Unknown tool: ${toolName}`);
  }

  return err(-32601, `Method not found: ${method}`);
}

export function startMcpServer() {
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
  let buf = Buffer.alloc(0);
  let useFraming = null;

  const send = (obj) => {
    if (!obj) return;
    const json = JSON.stringify(obj);
    if (useFraming) {
      const payload = Buffer.from(json, 'utf8');
      process.stdout.write(`Content-Length: ${payload.length}\r\n\r\n`);
      process.stdout.write(payload);
    } else {
      process.stdout.write(`${json}\n`);
    }
  };

  const dispatch = (raw) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    try {
      const msg = JSON.parse(trimmed);
      const res = handleMcpMessage(msg, registry);
      if (res) send(res);
    } catch {
      // Ignore malformed chunk
    }
  };

  process.stdin.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length > 0) {
      const str = buf.toString('utf8');
      if (str.startsWith('Content-Length:')) {
        useFraming = true;
        const sep = buf.indexOf('\r\n\r\n');
        if (sep === -1) break;
        const header = buf.slice(0, sep).toString('utf8');
        const m = header.match(/Content-Length:\s*(\d+)/i);
        if (!m) { buf = buf.slice(sep + 4); continue; }
        const len = Number(m[1]);
        const end = sep + 4 + len;
        if (buf.length < end) break;
        const body = buf.slice(sep + 4, end).toString('utf8');
        buf = buf.slice(end);
        dispatch(body);
      } else {
        if (useFraming === null) useFraming = false;
        const nl = buf.indexOf('\n');
        if (nl === -1) break;
        const line = buf.slice(0, nl).toString('utf8');
        buf = buf.slice(nl + 1);
        dispatch(line);
      }
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  startMcpServer();
}
