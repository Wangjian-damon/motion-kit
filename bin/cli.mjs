#!/usr/bin/env node
/**
 * motion-kit CLI — 零依赖开源分发与 UI 工艺审计入口。
 *
 * 任何外部开发者无需克隆仓库，直接一行编排、安装或审计：
 *   npx github:wangjian-damon/motion-kit plan "SaaS 计费与设置页" --stack react-tailwind  # 一句话自动编排 UI 工艺 + 动效蓝图 Prompt
 *   npx github:wangjian-damon/motion-kit install             # 全局安装 Apply + Review 双 Skill
 *   npx github:wangjian-damon/motion-kit install --project   # 安装到当前项目的 .agents/skills/
 *   npx github:wangjian-damon/motion-kit lint ./src          # 静态扫描 P0/P1/P2 UI 工艺与动效问题（含评分与修复建议）
 *   npx github:wangjian-damon/motion-kit lint ./src --prompt # 直接生成可粘贴给 AI 的精准修复 Prompt
 *   npx github:wangjian-damon/motion-kit list                # 查看全部 69 张跨平台动效资产
 *   npx github:wangjian-damon/motion-kit show bottom-sheet   # 直接输出去库化 AI 提示词
 *   npx github:wangjian-damon/motion-kit mcp                 # 启动内置零依赖 MCP Server
 *   npx github:wangjian-damon/motion-kit uninstall           # 卸载全局 Skill
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startMcpServer } from './mcp.mjs';
import {
  lintSource,
  scoreLintResults,
  formatLintReport,
  formatLintSarif,
  generateFixPrompt,
  getUiCraftBaseline,
  SUPPORTED_EXTENSIONS,
} from '../src/lint.js';
import { composeUiBlueprint, renderBlueprintPrompt } from '../src/composer.js';
import { scanProject, formatScanReport, renderTailoredCursorRule } from '../src/scanner.js';
import { renderConsumerCardMarkdown, renderSkillIndexMarkdown } from '../src/consumer-card.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONSUMER_SKILLS = ['motion-kit-apply', 'motion-kit-review'];
const REGISTRY_PATH = path.join(ROOT, 'dist', 'registry.json');
const SHADCN_DIR = path.join(ROOT, 'dist', 'shadcn');
const IGNORE_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'out',
  '.next',
  '.nuxt',
  'coverage',
  'vendor',
  '.playwright-cli',
  '.agents',
  '.claude',
  '.cursor',
]);

const argv = process.argv.slice(2);
const positional = [];
const flags = new Set();
const flagValues = {};

const VALUE_FLAGS = new Set(['--lang', '--stack', '--tone', '--style', '--from', '--dir']);

for (let i = 0; i < argv.length; i++) {
  const arg = argv[i];
  if (arg.startsWith('--')) {
    const eq = arg.indexOf('=');
    if (eq !== -1) {
      flags.add(arg.slice(0, eq));
      flagValues[arg.slice(0, eq)] = arg.slice(eq + 1);
    } else if (VALUE_FLAGS.has(arg) && i + 1 < argv.length && !argv[i + 1].startsWith('-')) {
      flags.add(arg);
      flagValues[arg] = argv[++i];
    } else {
      flags.add(arg);
    }
  } else if (arg.startsWith('-')) {
    flags.add(arg);
  } else {
    positional.push(arg);
  }
}

const cmd = positional[0] || 'install';

function printHelp() {
  console.log(`
MotionKit · AI 前端 UI 工艺编排、动效规格与静态体检 CLI

用法:
  motion-kit scan [dir]          扫描项目技术栈、已有动效库、设计 Token 与全库工艺评分，输出定制建议
                                 选项：--lang en|zh  --json  --write-rule（生成仓库定制版 .cursor/rules/motion-kit-craft.mdc）
  motion-kit plan "<需求>"       一句话自动组合 UI 布局工艺 + 视觉方向 + 角色化动效预算 + 完整 AI Prompt
                                 选项：--stack react-tailwind|vue|taro|swiftui|flutter|vanilla
                                       --tone restrained|balanced|showcase
                                       --style minimal-precision|warm-editorial|playful-consumer|high-density-pro|spatial-showcase
                                       --from <DESIGN.md|globals.css>（继承项目既有色板与变量）  --lang en|zh  --full  --json
  motion-kit add <id...>         支持一次拷贝多个零依赖 React+Tailwind+TS 原语组件（--list 查看列表，--dir 指定目录）
  motion-kit install             全局安装双 Skill（motion-kit-apply + motion-kit-review）到本机 AI Agent
                                 选项：--project（项目级） --cursor-rule（仅生成 .cursor/rules/motion-kit-craft.mdc） --link --lang en|zh
  motion-kit lint [path]         静态扫描 CSS/WXSS/HTML/Vue/React/Tailwind 的 18 条 UI 与动效规则（含工艺评分）
                                 选项：--lang zh|en  --prompt（输出 AI 修复 Prompt）  --sarif（SARIF 2.1.0 CI 报告）  --json  --strict
  motion-kit list                按六大性质列出全部跨平台动效资产
  motion-kit show <id>           输出指定效果的去库化 AI 提示词（默认英文，--lang zh 输出中文）
  motion-kit mcp                 启动零依赖内置 MCP Server（Tools + Resources + Prompts）
  motion-kit uninstall           卸载本机全局安装的 MotionKit Skills

快速示例:
  npx github:wangjian-damon/motion-kit plan "SaaS billing & webhook settings" --stack react-tailwind --from ./DESIGN.md
  npx github:wangjian-damon/motion-kit add state-button
  npx github:wangjian-damon/motion-kit install --cursor-rule
  npx github:wangjian-damon/motion-kit lint ./src --sarif
  npx github:wangjian-damon/motion-kit mcp
`);
}

function getGlobalTargets({ forUninstall = false } = {}) {
  const home = os.homedir();
  const candidates = [
    { name: 'Universal (.agents)', parent: path.join(home, '.agents', 'skills'), always: true },
    {
      name: 'Antigravity (~/.gemini/config)',
      parent: path.join(home, '.gemini', 'config', 'skills'),
      detect: forUninstall
        ? path.join(home, '.gemini', 'config', 'skills')
        : path.join(home, '.gemini', 'config', 'skills'),
    },
    { name: 'Claude Code', parent: path.join(home, '.claude', 'skills'), detect: path.join(home, '.claude') },
    { name: 'Cursor', parent: path.join(home, '.cursor', 'skills'), detect: path.join(home, '.cursor') },
    { name: 'Codex', parent: path.join(home, '.codex', 'skills'), detect: path.join(home, '.codex') },
  ];
  return candidates.filter((t) => t.always || (t.detect && fs.existsSync(t.detect)));
}

function removeIfExists(p) {
  try {
    const st = fs.lstatSync(p);
    if (st.isSymbolicLink() || st.isFile()) fs.unlinkSync(p);
    else fs.rmSync(p, { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}

function writeLocalizedRefs(applyDest, lang) {
  const reg = loadRegistry();
  const refDir = path.join(applyDest, 'references');
  const effDir = path.join(refDir, 'effects');
  fs.mkdirSync(effDir, { recursive: true });
  fs.writeFileSync(path.join(refDir, 'registry-index.md'), renderSkillIndexMarkdown(reg, { lang }), 'utf8');
  for (const card of reg.effects) {
    fs.writeFileSync(path.join(effDir, `${card.id}.md`), renderConsumerCardMarkdown(card, { lang }), 'utf8');
  }
}

function installOne(name, src, dest, useSymlink, lang) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  removeIfExists(dest);
  // 指定非默认语言（zh）时对 motion-kit-apply 使用拷贝模式，避免改写仓库内默认的英文消费卡
  const linkThis = useSymlink && !(lang === 'zh' && name === 'motion-kit-apply');
  if (linkThis) {
    fs.symlinkSync(src, dest, 'dir');
  } else {
    fs.cpSync(src, dest, { recursive: true });
    if (lang === 'zh' && name === 'motion-kit-apply') {
      writeLocalizedRefs(dest, 'zh');
    }
  }
}

function installSkill() {
  for (const name of CONSUMER_SKILLS) {
    const src = path.join(ROOT, '.agents', 'skills', name);
    if (!fs.existsSync(src)) {
      console.error(`错误：未找到 Skill 源目录 ${src}`);
      process.exitCode = 1;
      return;
    }
  }

  // 远程 npx 运行在临时缓存目录中，默认用拷贝模式确保清理缓存后仍长期有效；本地仓库可用 --link 软链
  const useSymlink = flags.has('--link');
  const lang = String(flagValues['--lang'] || 'en').toLowerCase() === 'zh' ? 'zh' : 'en';

  if (flags.has('--cursor-rule')) {
    const ruleDir = path.join(process.cwd(), '.cursor', 'rules');
    const rulePath = path.join(ruleDir, 'motion-kit-craft.mdc');
    fs.mkdirSync(ruleDir, { recursive: true });
    const mdc = [
      '---',
      'description: MotionKit UI Craft, Motion Physics & Anti-AI-Slop Baseline (zero runtime deps)',
      'globs: ["**/*.{tsx,jsx,vue,css,scss,wxss,html,svelte}"]',
      'alwaysApply: false',
      '---',
      '',
      getUiCraftBaseline(lang),
      '',
      '## On-Demand CLI / MCP',
      '- Plan a screen from one sentence: `npx github:wangjian-damon/motion-kit plan "<intent>"`',
      '- Audit before shipping: `npx github:wangjian-damon/motion-kit lint ./src --prompt`',
      '',
    ].join('\n');
    fs.writeFileSync(rulePath, mdc, 'utf8');
    console.log(`✓ 已生成轻量 Cursor 规则 (${lang})：${rulePath}`);
    return;
  }

  if (flags.has('--project')) {
    for (const name of CONSUMER_SKILLS) {
      const src = path.join(ROOT, '.agents', 'skills', name);
      const dest = path.join(process.cwd(), '.agents', 'skills', name);
      installOne(name, src, dest, useSymlink, lang);
      console.log(`✓ 已安装到当前项目 (${lang})：${dest}`);
    }
    console.log('  团队成员拉取仓库后，Agent 将自动应用 MotionKit UI 工艺基线、动效规范与评审流。');
    return;
  }

  const targets = getGlobalTargets();
  for (const t of targets) {
    for (const name of CONSUMER_SKILLS) {
      const src = path.join(ROOT, '.agents', 'skills', name);
      const dest = path.join(t.parent, name);
      installOne(name, src, dest, useSymlink, lang);
      console.log(`✓ 已安装 [${t.name}] (${lang}) → ${dest}`);
    }
  }

  console.log('\n安装完成！现在在任意前端项目中：');
  console.log('  · motion-kit-apply  自动提供 UI 工艺与动效物理底线 + 69 张跨平台动效规格');
  console.log('  · motion-kit-review 自动提供交付前 P0/P1/P2 审查、Break-UI 压测与静态 Lint 引导');
}

function uninstallSkill() {
  const targets = getGlobalTargets({ forUninstall: true });
  let removed = 0;
  for (const t of targets) {
    for (const name of CONSUMER_SKILLS) {
      const dest = path.join(t.parent, name);
      if (removeIfExists(dest)) {
        console.log(`✓ 已卸载 [${t.name}] ${dest}`);
        removed++;
      }
    }
  }
  if (flags.has('--project')) {
    for (const name of CONSUMER_SKILLS) {
      const projDest = path.join(process.cwd(), '.agents', 'skills', name);
      if (removeIfExists(projDest)) {
        console.log(`✓ 已卸载 [当前项目] ${projDest}`);
        removed++;
      }
    }
  }
  if (!removed) console.log('未发现已安装的 MotionKit Skills。');
}

function collectFiles(targetPath) {
  const resolved = path.resolve(process.cwd(), targetPath || '.');
  if (!fs.existsSync(resolved)) {
    throw new Error(`路径不存在：${targetPath}`);
  }
  const st = fs.statSync(resolved);
  if (st.isFile()) return [resolved];

  const files = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (IGNORE_DIRS.has(entry.name)) continue;
        walk(path.join(dir, entry.name));
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (SUPPORTED_EXTENSIONS.has(ext)) {
          files.push(path.join(dir, entry.name));
        }
      }
    }
  };
  walk(resolved);
  return files.sort();
}

function runLint(targetArg) {
  const lang = flagValues['--lang'] || 'en';
  const asJson = flags.has('--json');
  const asPrompt = flags.has('--prompt');
  const asSarif = flags.has('--sarif');
  const strict = flags.has('--strict');

  let files;
  try {
    files = collectFiles(targetArg || '.');
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
    return;
  }

  if (!files.length) {
    console.log(
      lang === 'zh'
        ? '未找到可审计的前端文件（.css/.scss/.wxss/.acss/.html/.vue/.jsx/.tsx/.svelte）。'
        : 'No supported frontend files found (.css/.scss/.wxss/.acss/.html/.vue/.jsx/.tsx/.svelte).',
    );
    return;
  }

  const results = files.map((abs) => {
    const rel = path.relative(process.cwd(), abs) || path.basename(abs);
    const code = fs.readFileSync(abs, 'utf8');
    return lintSource(code, { filename: rel, lang });
  });

  if (asSarif) {
    console.log(JSON.stringify(formatLintSarif(results), null, 2));
  } else if (asJson) {
    const summary = scoreLintResults(results);
    console.log(JSON.stringify({ summary, results: results.filter((r) => r.findings.length) }, null, 2));
  } else if (asPrompt) {
    console.log(generateFixPrompt(results, { lang }));
  } else {
    console.log(formatLintReport(results, { lang }));
  }

  const hasP0 = results.some((r) => r.summary.P0 > 0);
  const hasP1 = results.some((r) => r.summary.P1 > 0);
  if (hasP0 || (strict && hasP1)) {
    process.exitCode = 1;
  }
}

function loadRegistry() {
  return JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
}

function listEffects() {
  const reg = loadRegistry();
  const order = ['反馈', '连续', '方向', '权重', '材质', '节奏'];
  console.log(`\nMotionKit · 共 ${reg.count} 张跨平台动效资产卡\n`);
  for (const nature of order) {
    const items = reg.effects.filter((e) => e.nature === nature);
    if (!items.length) continue;
    console.log(`[${nature}] (${items.length})`);
    for (const e of items) {
      console.log(`  - ${e.id.padEnd(16)} ${e.name} (${e.platform} / ${e.layer})`);
    }
    console.log('');
  }
}

function showEffect(id) {
  if (!id) {
    console.error('请指定效果 id，例如：motion-kit show bottom-sheet');
    process.exitCode = 1;
    return;
  }
  const reg = loadRegistry();
  const card = reg.effects.find((e) => e.id === id);
  if (!card) {
    console.error(`未找到效果 "${id}"。运行 motion-kit list 查看可用列表。`);
    process.exitCode = 1;
    return;
  }
  const useZh = String(flagValues['--lang'] || 'en').toLowerCase() === 'zh';
  const prompt = useZh
    ? (card.ai_assets.prompt || '')
    : (card.ai_assets.prompt_en || card.ai_assets.prompt || '');
  const dontRaw = useZh
    ? card.ai_assets.dont_do
    : (card.ai_assets.dont_do_en || card.ai_assets.dont_do);
  const dontDo = dontRaw ? `\n\n${useZh ? '别让它做的' : 'Do NOT Do'}:\n${dontRaw}` : '';
  console.log(prompt + dontDo);
}

function addShadcnComponent(idsArg) {
  const regPath = path.join(SHADCN_DIR, 'registry.json');
  if (!fs.existsSync(regPath)) {
    console.error('错误：未找到 dist/shadcn/registry.json，请先运行 npm run build。');
    process.exitCode = 1;
    return;
  }
  const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  const ids = (Array.isArray(idsArg) ? idsArg : [idsArg]).filter(Boolean);
  if (flags.has('--list') || ids.length === 0) {
    console.log(`\nMotionKit · ${reg.items.length} 个零依赖 React + Tailwind + TS 原语组件：\n`);
    for (const item of reg.items) {
      console.log(`  - ${item.name.padEnd(22)} ${item.title}`);
    }
    console.log('\n用法：motion-kit add <id1> [id2 ...] [--dir ./src/components/motion-kit]\n');
    return;
  }

  const targetDir = path.resolve(process.cwd(), flagValues['--dir'] || path.join('components', 'motion-kit'));
  fs.mkdirSync(targetDir, { recursive: true });

  for (const id of ids) {
    const itemPath = path.join(SHADCN_DIR, 'r', `${id}.json`);
    if (!fs.existsSync(itemPath)) {
      console.error(`未找到组件 "${id}"。运行 motion-kit add --list 查看可用列表。`);
      process.exitCode = 1;
      continue;
    }
    const item = JSON.parse(fs.readFileSync(itemPath, 'utf8'));
    for (const f of item.files || []) {
      const dest = path.join(targetDir, path.basename(f.path));
      fs.writeFileSync(dest, f.content, 'utf8');
      console.log(`✓ 已写入零依赖组件：${dest}`);
    }
  }
}

function runScan(targetArg) {
  const lang = flagValues['--lang'] || 'en';
  let profile;
  try {
    profile = scanProject(targetArg || '.', { lang });
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
    return;
  }

  if (flags.has('--write-rule')) {
    const ruleDir = path.join(profile.rootDir, '.cursor', 'rules');
    const rulePath = path.join(ruleDir, 'motion-kit-craft.mdc');
    fs.mkdirSync(ruleDir, { recursive: true });
    fs.writeFileSync(rulePath, renderTailoredCursorRule(profile, { lang }), 'utf8');
    console.log(`✓ 已生成仓库定制版 Cursor 规则 (${lang})：${rulePath}`);
  }

  if (flags.has('--json')) {
    console.log(JSON.stringify(profile, null, 2));
  } else {
    console.log(formatScanReport(profile, { lang }));
  }
}

function planUi(intentParts) {
  const intent = intentParts.join(' ').trim();
  const lang = flagValues['--lang'] || (/[\u4e00-\u9fff]/.test(intent) ? 'zh' : 'en');
  const stack = flagValues['--stack'] || '';
  const tone = flagValues['--tone'] || '';
  const style = flagValues['--style'] || '';
  let designContext = '';
  if (flagValues['--from']) {
    const srcPath = path.resolve(process.cwd(), flagValues['--from']);
    if (!fs.existsSync(srcPath)) {
      console.error(`错误：未找到设计上下文文件 ${flagValues['--from']}`);
      process.exitCode = 1;
      return;
    }
    designContext = fs.readFileSync(srcPath, 'utf8');
  }
  const asJson = flags.has('--json');
  const includeSpecDetails = flags.has('--full');
  const reg = loadRegistry();

  const bp = composeUiBlueprint(intent, { stack, tone, style, designContext, lang, registry: reg });
  if (asJson) {
    console.log(JSON.stringify(bp, null, 2));
  } else {
    console.log(renderBlueprintPrompt(bp, { lang, includeSpecDetails }));
  }
}

if (flags.has('-h') || flags.has('--help') || cmd === 'help') {
  printHelp();
} else if (cmd === 'scan') {
  runScan(positional[1]);
} else if (cmd === 'plan' || cmd === 'compose') {
  planUi(positional.slice(1));
} else if (cmd === 'add') {
  addShadcnComponent(positional.slice(1));
} else if (cmd === 'install') {
  installSkill();
} else if (cmd === 'uninstall') {
  uninstallSkill();
} else if (cmd === 'lint') {
  runLint(positional[1]);
} else if (cmd === 'list') {
  listEffects();
} else if (cmd === 'show') {
  showEffect(positional[1]);
} else if (cmd === 'mcp') {
  startMcpServer();
} else {
  console.error(`未知命令: ${cmd}`);
  printHelp();
  process.exitCode = 1;
}
