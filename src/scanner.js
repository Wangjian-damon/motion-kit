/**
 * scanner.js — Zero-dependency repository profiler & tailored UI craft rule generator.
 *
 * Scans an existing frontend repository (package.json, DESIGN.md, CSS/Tailwind tokens,
 * and source files) to detect its stack, installed UI/motion/AI libraries, inherited
 * design tokens, repo-wide Craft Score, worst-offending files, and recommended
 * MotionKit primitives — and outputs a repo-tailored `.cursor/rules/motion-kit-craft.mdc`.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  lintSource,
  scoreLintResults,
  getUiCraftBaseline,
  LINT_RULES,
  SUPPORTED_EXTENSIONS,
} from './lint.js';
import { extractDesignTokens } from './composer.js';

const DEFAULT_IGNORE_DIRS = new Set([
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
  'shots',
]);

const TOKEN_CANDIDATES = [
  'DESIGN.md',
  'design.md',
  'globals.css',
  'src/globals.css',
  'src/index.css',
  'src/app/globals.css',
  'app/globals.css',
  'src/styles/globals.css',
  'styles/tokens.css',
  'tailwind.config.js',
  'tailwind.config.ts',
  'tailwind.config.mjs',
];

/**
 * Pure function: build a structured repository profile from package metadata,
 * source files, and token source contents (no disk I/O).
 */
export function detectProjectProfile({
  rootDir = '.',
  pkgJson = null,
  hasShadcnConfig = false,
  files = [],
  tokenSources = [],
  lang = 'en',
} = {}) {
  const useZh = String(lang || '').toLowerCase() === 'zh';
  const allDeps = {
    ...(pkgJson?.dependencies || {}),
    ...(pkgJson?.devDependencies || {}),
    ...(pkgJson?.peerDependencies || {}),
  };
  const depNames = Object.keys(allDeps);

  const hasDep = (name) => Boolean(allDeps[name]);
  const hasDepPrefix = (prefix) => depNames.some((d) => d.startsWith(prefix));

  const extCounts = {};
  for (const f of files) {
    const ext = path.extname(f.filename || '').toLowerCase();
    if (ext) extCounts[ext] = (extCounts[ext] || 0) + 1;
  }

  // 1. Detect primary stack
  let stack = 'vanilla';
  if (hasDep('@tarojs/taro') || (extCounts['.wxss'] || 0) > 0 || (extCounts['.acss'] || 0) > 0) {
    stack = 'taro-miniprogram';
  } else if (hasDep('vue') || hasDep('nuxt') || (extCounts['.vue'] || 0) > 0) {
    stack = 'vue';
  } else if (hasDep('svelte') || (extCounts['.svelte'] || 0) > 0) {
    stack = 'svelte';
  } else if (hasDep('react') || hasDep('next') || (extCounts['.tsx'] || 0) > 0 || (extCounts['.jsx'] || 0) > 0) {
    stack = 'react-tailwind';
  }

  // 2. Detect notable UI / motion / AI libraries
  const libraries = [];
  if (hasDep('framer-motion') || hasDep('motion')) libraries.push(hasDep('motion') ? 'motion' : 'framer-motion');
  if (hasDep('gsap')) libraries.push('gsap');
  if (hasDep('three')) libraries.push('three');
  if (hasDep('tailwindcss')) libraries.push('tailwindcss');
  if (hasDep('clsx') || hasDep('tailwind-merge') || hasDep('class-variance-authority')) libraries.push('clsx/cva');
  if (hasDepPrefix('@radix-ui/')) libraries.push('@radix-ui');
  if (hasDep('ai') || hasDepPrefix('@ai-sdk/')) libraries.push('vercel-ai-sdk');
  if (hasDepPrefix('@openuidev/')) libraries.push('@openuidev');
  if (hasDep('@tarojs/taro')) libraries.push('@tarojs/taro');
  if (hasShadcnConfig) libraries.push('shadcn/ui');

  // 3. Inherit existing project design tokens
  const mergedTokensText = tokenSources.map((s) => (typeof s === 'string' ? s : s?.content || '')).join('\n\n');
  const inheritedDesign = extractDesignTokens(mergedTokensText);

  // 4. Audit all collected source files
  const lintResults = files.map((f) => lintSource(f.code || '', { filename: f.filename || '', lang }));
  const craftScore = scoreLintResults(lintResults);

  const worstFiles = lintResults
    .filter((r) => r.findings.length > 0)
    .map((r) => {
      const sc = scoreLintResults(r);
      return {
        filename: r.filename,
        total: r.summary.total,
        P0: r.summary.P0,
        P1: r.summary.P1,
        P2: r.summary.P2,
        score: sc.score,
        grade: sc.grade,
        topRule: r.findings[0]?.rule || '',
      };
    })
    .sort((a, b) => (
      b.P0 - a.P0 ||
      b.P1 - a.P1 ||
      b.total - a.total ||
      a.score - b.score
    ))
    .slice(0, 5);

  const ruleFreq = new Map();
  for (const r of lintResults) {
    for (const f of r.findings) {
      ruleFreq.set(f.rule, (ruleFreq.get(f.rule) || 0) + 1);
    }
  }
  const topRules = [...ruleFreq.entries()]
    .map(([rule, count]) => ({
      rule,
      count,
      severity: LINT_RULES[rule]?.severity || 'P1',
      fix: useZh ? (LINT_RULES[rule]?.fix_zh || '') : (LINT_RULES[rule]?.fix_en || ''),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // 5. Recommend tailored MotionKit primitives
  const hasAiSdk = libraries.includes('vercel-ai-sdk') || libraries.includes('@openuidev');
  let recommendedSpecs;
  if (hasAiSdk) {
    recommendedSpecs = ['ai-stream', 'genui-message-shell', 'dynamic-pill', 'fluid-height', 'skeleton-fade'];
  } else if (stack === 'taro-miniprogram') {
    recommendedSpecs = ['snap-sheet', 'tap', 'swipe', 'pull-refresh', 'state-button'];
  } else {
    recommendedSpecs = ['state-button', 'accordion', 'anchor-popover', 'toast-stack', 'command-palette'];
  }

  const recommendedAdd = stack === 'react-tailwind'
    ? recommendedSpecs.filter((id) => !['snap-sheet', 'tap', 'swipe', 'pull-refresh'].includes(id))
    : [];

  return {
    rootDir,
    projectName: pkgJson?.name || path.basename(path.resolve(rootDir || '.')) || 'project',
    stack,
    libraries,
    hasShadcnConfig,
    fileCount: files.length,
    extCounts,
    inheritedDesign,
    craftScore,
    worstFiles,
    topRules,
    recommendedSpecs,
    recommendedAdd,
  };
}

/**
 * Scan a directory on disk and build a full repository profile.
 */
export function scanProject(targetDir = '.', { lang = 'en', maxFiles = 250, ignoreDirs = DEFAULT_IGNORE_DIRS } = {}) {
  const resolved = path.resolve(process.cwd(), targetDir || '.');
  if (!fs.existsSync(resolved)) {
    throw new Error(`路径不存在：${targetDir}`);
  }

  let pkgJson = null;
  const pkgPath = path.join(resolved, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      pkgJson = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    } catch {
      pkgJson = null;
    }
  }

  const hasShadcnConfig = fs.existsSync(path.join(resolved, 'components.json'));

  const tokenSources = [];
  for (const rel of TOKEN_CANDIDATES) {
    const abs = path.join(resolved, rel);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      try {
        tokenSources.push({ path: rel, content: fs.readFileSync(abs, 'utf8').slice(0, 24000) });
      } catch {
        // Ignore unreadable token files
      }
    }
  }

  const files = [];
  const walk = (dir) => {
    if (files.length >= maxFiles) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (files.length >= maxFiles) return;
      if (entry.isDirectory()) {
        if (ignoreDirs.has(entry.name)) continue;
        walk(path.join(dir, entry.name));
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (!SUPPORTED_EXTENSIONS.has(ext)) continue;
        const abs = path.join(dir, entry.name);
        const rel = path.relative(resolved, abs) || entry.name;
        try {
          files.push({ filename: rel.replace(/\\/g, '/'), code: fs.readFileSync(abs, 'utf8') });
        } catch {
          // Skip unreadable files
        }
      }
    }
  };
  walk(resolved);

  return detectProjectProfile({
    rootDir: resolved,
    pkgJson,
    hasShadcnConfig,
    files,
    tokenSources,
    lang,
  });
}

/**
 * Format a repository profile into a concise CLI / Markdown report.
 */
export function formatScanReport(profile, { lang = 'en' } = {}) {
  const useZh = String(lang || '').toLowerCase() === 'zh';
  const libsText = profile.libraries.length ? profile.libraries.join(', ') : (useZh ? '无外部动效/UI 运行时' : 'zero external UI/motion runtimes');
  const sc = profile.craftScore;
  const lines = useZh
    ? [
        `MotionKit 仓库画像 · ${profile.projectName}`,
        `- 技术栈：${profile.stack} ｜ 已检测库：${libsText}`,
        `- 扫描文件：${profile.fileCount} 个 ｜ 全库工艺评分：${sc.score}/100 (${sc.grade}) · 问题 ${sc.total} 项（P0: ${sc.P0} · P1: ${sc.P1} · P2: ${sc.P2}）`,
      ]
    : [
        `MotionKit Repository Profile · ${profile.projectName}`,
        `- Stack: ${profile.stack} | Detected libraries: ${libsText}`,
        `- Files scanned: ${profile.fileCount} | Repo Craft Score: ${sc.score}/100 (${sc.grade}) · ${sc.total} issue(s) (P0: ${sc.P0} · P1: ${sc.P1} · P2: ${sc.P2})`,
      ];

  if (profile.inheritedDesign?.hasTokens) {
    lines.push(
      useZh
        ? `- 继承项目设计 Token：${profile.inheritedDesign.summary_zh}`
        : `- Inherited Design Tokens: ${profile.inheritedDesign.summary_en}`,
    );
  }

  if (profile.worstFiles.length) {
    lines.push('', useZh ? '优先修复文件（Top 5）：' : 'Top Files to Fix First:');
    for (const wf of profile.worstFiles) {
      lines.push(`  - ${wf.filename} (${wf.score}/100 ${wf.grade} · P0:${wf.P0} P1:${wf.P1} P2:${wf.P2} · ${wf.topRule})`);
    }
  }

  if (profile.topRules.length) {
    lines.push('', useZh ? '高频重复缺陷：' : 'Most Frequent Craft & Motion Issues:');
    for (const tr of profile.topRules) {
      lines.push(`  - [${tr.severity}] ${tr.rule} (×${tr.count})`);
    }
  }

  lines.push('', useZh ? '推荐下一步：' : 'Recommended Next Steps:');
  if (profile.recommendedAdd.length) {
    lines.push(`  - npx github:wangjian-damon/motion-kit add ${profile.recommendedAdd.join(' ')}`);
  } else {
    lines.push(
      useZh
        ? `  - 推荐按需检索规范：${profile.recommendedSpecs.join(', ')}`
        : `  - Recommended specs: ${profile.recommendedSpecs.join(', ')}`,
    );
  }
  if (profile.worstFiles[0]) {
    lines.push(`  - npx github:wangjian-damon/motion-kit lint ${profile.worstFiles[0].filename} --prompt`);
  }
  lines.push('  - npx github:wangjian-damon/motion-kit scan --write-rule');

  return lines.join('\n');
}

/**
 * Pure function: generate a repo-tailored `.cursor/rules/motion-kit-craft.mdc` file
 * inheriting the repository's detected stack, libraries, tokens, and recurring issues.
 */
export function renderTailoredCursorRule(profile, { lang = 'en' } = {}) {
  const useZh = String(lang || '').toLowerCase() === 'zh';
  const libsText = profile.libraries.length ? profile.libraries.join(', ') : 'zero external motion runtimes';
  const hasFramer = profile.libraries.includes('framer-motion') || profile.libraries.includes('motion');
  const runtimeNote = hasFramer
    ? (useZh
        ? '项目已安装 Motion/Framer Motion，严禁再引入 GSAP/额外动效库；常规按压/折叠优先用 CSS 合成层，Motion 组件禁止动画 width/height/top/left。'
        : 'Project already uses Motion/Framer Motion — do NOT add GSAP or competing runtimes; prefer CSS compositor transitions for simple controls and never animate width/height/top/left in Motion props.')
    : (useZh
        ? '项目当前零重型动画运行时依赖，严禁擅自引入 Framer Motion / GSAP / Three.js；全部动效使用原生 CSS 合成层与轻量原语实现。'
        : 'Do NOT introduce Framer Motion, GSAP, or Three.js — implement all UI motion natively with CSS compositor properties and zero-dependency primitives.');

  const lines = [
    '---',
    `description: MotionKit tailored UI Craft & Motion rules for ${profile.projectName} (${profile.stack})`,
    'globs: ["**/*.{tsx,jsx,vue,css,scss,wxss,html,svelte}"]',
    'alwaysApply: false',
    '---',
    '',
    useZh ? `# ${profile.projectName} · 定制 UI 工艺与动效约束` : `# ${profile.projectName} · Tailored UI Craft & Motion Rules`,
    '',
    useZh
      ? `- **检测技术栈**：${profile.stack}（既有库：${libsText}）`
      : `- **Detected Stack**: ${profile.stack} (existing libraries: ${libsText})`,
    `- **${useZh ? '运行时约束' : 'Runtime Guardrail'}**: ${runtimeNote}`,
  ];

  if (profile.inheritedDesign?.hasTokens) {
    lines.push(
      useZh
        ? `- **必须继承的项目既有 Token（禁止覆盖品牌色与字体）**：${profile.inheritedDesign.summary_zh}`
        : `- **Preserve Project Design Tokens (do not overwrite brand colors/fonts)**: ${profile.inheritedDesign.summary_en}`,
    );
  }

  if (profile.topRules.length) {
    lines.push(
      '',
      useZh ? '## 本仓库当前高频缺陷（写新代码与改旧代码时优先规避）' : '## Recurring Issues Found in This Repo (Avoid & Fix)',
    );
    for (const tr of profile.topRules) {
      lines.push(`- [${tr.severity}] \`${tr.rule}\` (×${tr.count}): ${tr.fix}`);
    }
  }

  lines.push('', getUiCraftBaseline(useZh ? 'zh' : 'en'), '');
  return lines.join('\n');
}
