#!/usr/bin/env node
/**
 * motion-kit MCP Server — 零依赖内置 Model Context Protocol（JSON-RPC 2.0 over stdio）。
 *
 * 启动方式：
 *   npx github:wangjian-damon/motion-kit mcp
 *   node bin/mcp.mjs
 *
 * 提供 5 个极省 Token 的按需检索与审计工具：
 *   1. search_motion_specs   — 按中英文关键词、场景、性质或代码层检索 69 张动效卡
 *   2. get_motion_spec       — 按 id 读取完整去库化实现规范 + 可选自定义参数覆盖（品牌色/节奏/强度）
 *   3. list_motion_presets   — 列出精选场景套件（区分 Product Core 日常业务层与 Showcase 展示层）
 *   4. get_ui_craft_baseline — 获取精简版 UI 工艺、动效克制与反 AI 廉价味默认宪法
 *   5. audit_ui_code         — 对 CSS / WXSS / HTML / Vue / React / Tailwind 代码跑 12 条静态 P0/P1/P2 审计（含评分与可选修复 Prompt）
 *
 * 兼容 Content-Length LSP 帧与换行分隔 JSON-RPC 2.0（适配 Claude Code / Cursor / Antigravity / Windsurf）。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintSource, formatLintReport, generateFixPrompt, getUiCraftBaseline } from '../src/lint.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'dist', 'registry.json');

export const MCP_PRESETS = [
  { id: 'product-micro', tier: 'product', name: 'Product Micro-Interactions', ids: ['state-button', 'toast-stack', 'accordion', 'anchor-popover', 'number-flow', 'tooltip-group', 'fluid-height', 'dynamic-pill', 'scroll-fade'] },
  { id: 'ai-interfaces', tier: 'product', name: 'AI Chat & Voice Pack', ids: ['ai-stream', 'voice-wave', 'dynamic-pill', 'shader-orb', 'fluid-height'] },
  { id: 'mobile-gestures', tier: 'product', name: 'iOS Touch Gestures', ids: ['tap', 'long-press', 'context-menu', 'bottom-sheet', 'snap-sheet', 'swipe', 'pull-refresh', 'edge-back', 'rubber-band'] },
  { id: 'saas-data', tier: 'product', name: 'SaaS Data Dashboard', ids: ['number-flow', 'bar-grow', 'bar-3d', 'cell-flash', 'sparkline-draw', 'count-up', 'state-button', 'toast-stack'] },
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
    name: 'search_motion_specs',
    description: 'Search MotionKit framework-agnostic UI motion & native WebGL 3D specs (69 live effects) by English/Chinese keyword, nature, layer, or scenario preset.',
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
    description: 'Statically audit CSS, WXSS, HTML, Vue, JSX/TSX, or Tailwind code across 12 UI craft & motion rules (Craft Score 0-100, exact fixes, and optional ready-to-apply AI Fix Prompt).',
    inputSchema: {
      type: 'object',
      required: ['code'],
      properties: {
        code: { type: 'string', description: 'Source code or stylesheet text to audit' },
        filename: { type: 'string', description: 'Optional filename hint (e.g., "Modal.tsx", "Card.vue", "styles.css", "card.wxss")' },
        lang: { type: 'string', enum: ['en', 'zh'], description: 'Report language (default "en")' },
        asFixPrompt: { type: 'boolean', description: 'When true, return a copy-ready surgical fix prompt instead of the standard report' },
      },
    },
  },
];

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
      capabilities: { tools: {} },
      serverInfo: { name: 'motion-kit', version: '1.0.0' },
    });
  }

  if (method === 'ping') {
    return ok({});
  }

  if (method === 'tools/list') {
    return ok({ tools: MCP_TOOLS });
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};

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
      const report = args.asFixPrompt
        ? generateFixPrompt(result, { lang })
        : formatLintReport(result, { lang });
      return ok({ content: [{ type: 'text', text: report }] });
    }

    if (toolName === 'search_motion_specs') {
      const q = String(args.query || '').trim().toLowerCase();
      const natRaw = String(args.nature || '').trim().toLowerCase();
      const nat = NATURE_ALIAS[natRaw] || String(args.nature || '').trim();
      const layer = String(args.layer || '').trim().toLowerCase();
      const scenario = String(args.scenario || '').trim().toLowerCase();
      const limit = Math.max(1, Math.min(30, Number(args.limit) || 12));

      const preset = scenario ? MCP_PRESETS.find((p) => p.id === scenario) : null;
      const presetSet = preset ? new Set(preset.ids) : null;

      const matches = (registry?.effects || []).filter((e) => {
        if (presetSet && !presetSet.has(e.id)) return false;
        if (nat && e.nature !== nat) return false;
        if (layer && e.layer !== layer) return false;
        if (!q) return true;
        const hay = [e.id, e.name, e.name_en, e.nature, e.layer, e.platform, e.summary, e.summary_en, e.source, e.source_en].join(' ').toLowerCase();
        return hay.includes(q);
      });

      const items = matches.slice(0, limit).map((e) => ({
        id: e.id,
        name_en: e.name_en || e.name,
        name: e.name,
        nature: e.nature,
        layer: e.layer,
        platform: e.platform,
        summary_en: e.summary_en || e.summary,
      }));

      const summary = items.length
        ? items.map((x) => `- \`${x.id}\` **${x.name_en}** (${x.layer}/${x.platform}): ${x.summary_en}`).join('\n')
        : 'No matching MotionKit specs found. Call list_motion_presets or broaden query.';
      return ok({
        content: [{ type: 'text', text: `Found ${matches.length} specs (showing ${items.length}):\n\n${summary}` }],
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
      const override = formatParametricOverride(args);
      const useZh = String(args.lang || '').toLowerCase() === 'zh';
      const promptBody = useZh
        ? (card.ai_assets?.prompt || '')
        : (card.ai_assets?.prompt_en || card.ai_assets?.prompt || '');
      const dontDoBody = useZh
        ? (card.ai_assets?.dont_do || '')
        : (card.ai_assets?.dont_do_en || card.ai_assets?.dont_do || '');
      const natureOut = useZh ? card.nature : (NATURE_EN[card.nature] || card.nature);
      const body = [
        `# ${useZh ? card.name : (card.name_en || card.name)} (${card.id})`,
        `Layer: ${card.layer} | Nature: ${natureOut} | Platform: ${card.platform}`,
        `Origin: ${useZh ? card.source : (card.source_en || card.source)}`,
        '',
        override,
        '## Implementation Spec (Framework-Agnostic)',
        promptBody,
        dontDoBody ? `\n## Do NOT Do\n${dontDoBody}` : '',
      ].filter(Boolean).join('\n');
      return ok({ content: [{ type: 'text', text: body }] });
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
